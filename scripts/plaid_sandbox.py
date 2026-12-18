"""Plaid Sandbox-only evidence; no credentials or account/transaction identifiers emitted.

Install client: uv run --with 'mcp==1.29.0' python scripts/plaid_sandbox.py --probe
Create one test Item and retrieve data: add --run instead of --probe.
The --run choice accepts standard Sandbox fixture data and no webhook.
"""
import argparse
import asyncio
from collections import defaultdict
from datetime import UTC, date, datetime, timedelta
from decimal import Decimal, ROUND_HALF_UP
from getpass import getpass
import json
import os
import re
import subprocess
import tempfile
import time

from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

SERVER_ARGS = ["--with", "plaid-python==47.0.0", "mcp-server-plaid==0.1.1"]
HOST = "https://sandbox.plaid.com"


def cents(amount):
    return int((Decimal(str(amount)) * 100).quantize(Decimal("1"), rounding=ROUND_HALF_UP))


class SandboxError(RuntimeError):
    pass


def api(path, credentials, access_token, **payload):
    if path not in ("/accounts/get", "/accounts/balance/get", "/transactions/get"):
        raise ValueError("Only approved Sandbox read endpoints are allowed")
    request = {**credentials, "access_token": access_token, **payload}
    # Request body goes via stdin, never as command-line args or logs.
    r = subprocess.run(["curl", "--silent", "--show-error", "--max-time", "30",
                        "-X", "POST", HOST + path, "-H", "Content-Type: application/json",
                        "--data-binary", "@-"], input=json.dumps(request),
                       capture_output=True, text=True, check=False)
    if r.returncode != 0:
        raise SandboxError("Network request failed at " + path)
    try:
        result = json.loads(r.stdout, parse_float=Decimal)
    except (ValueError, TypeError):
        raise SandboxError("Unexpected non-JSON response at " + path) from None
    if result.get("error_code"):
        # Do not log provider messages, request IDs, or raw responses.
        raise SandboxError(str(result["error_code"]))
    return result


def read_transactions(credentials, token, start, end):
    all_rows = []
    count = 100
    for _ in range(100):
        for attempt in range(8):
            try:
                page = api("/transactions/get", credentials, token,
                           start_date=start.isoformat(), end_date=end.isoformat(),
                           options={"count": count, "offset": len(all_rows)})
                break
            except SandboxError as exc:
                if str(exc) != "PRODUCT_NOT_READY" or attempt == 7:
                    raise
                time.sleep(8)
        rows = page.get("transactions", [])
        all_rows.extend(rows)
        if len(all_rows) >= page["total_transactions"]:
            # Deduplicate; never present multiple copies of one transaction.
            seen = {row["transaction_id"]: row for row in all_rows}
            if len(seen) != page["total_transactions"]:
                raise SandboxError("Transaction listing changed during pagination; retry")
            return list(seen.values())
        if not rows:
            raise SandboxError("Incomplete transaction pagination")
    raise SandboxError("Too many transaction pages; no partial report generated")


def spending_report(transactions):
    categories = defaultdict(lambda: [0, 0])
    merchants = defaultdict(lambda: [0, 0])
    days = defaultdict(lambda: [0, 0])
    total = 0
    paid = 0
    for t in transactions:
        if t.get("pending") or t.get("iso_currency_code") != "USD":
            continue
        value = cents(t["amount"])
        if value <= 0:
            continue
        pf = t.get("personal_finance_category") or {}
        primary, detailed = pf.get("primary") or "UNKNOWN", pf.get("detailed") or ""
        if primary.startswith("TRANSFER_") or "CREDIT_CARD_PAYMENT" in detailed:
            continue
        total += value
        paid += 1
        for groups, key in ((categories, primary),
                            (merchants, t.get("merchant_name") or "Sem comerciante identificado"),
                            (days, t["date"])):
            groups[key][0] += value
            groups[key][1] += 1
    def top(groups, order):
        items = sorted(groups.items(), key=lambda v: (-v[1][order], -v[1][1-order], v[0]))
        return [{"label": k, "amountUsdCents": v[0], "count": v[1]} for k, v in items[:5]]
    return {"scope": "positive settled USD amounts, excluding known transfers and credit-card payments",
            "paidExpenseCount": paid, "paidExpenseUsdCents": total,
            "patterns": {"highestCategories": top(categories, 0), "frequentMerchants": top(merchants, 1),
                         "highestSpendingDays": top(days, 0)}}


async def run(probe):
    if probe:
        # These are intentionally fake local placeholders. No tools/call or API requests.
        env = {"PLAID_CLIENT_ID": "local-probe-placeholder", "PLAID_SECRET": "local-probe-placeholder"}
        credentials = None
    else:
        client_id = os.getenv("PLAID_CLIENT_ID") or getpass("Plaid Sandbox Client ID: ")
        secret = os.getenv("PLAID_SECRET") or getpass("Plaid Sandbox Secret: ")
        if not client_id or not secret:
            raise SandboxError("Sandbox credentials required")
        env = {"PLAID_CLIENT_ID": client_id, "PLAID_SECRET": secret}
        credentials = {"client_id": client_id, "secret": secret}
    # Preserve only required tool/proxy configuration; never transmit app credentials elsewhere.
    for name in ("PATH", "HOME", "UV_CACHE_DIR", "HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY",
                 "NO_PROXY", "http_proxy", "https_proxy", "all_proxy", "no_proxy",
                 "SSL_CERT_FILE", "SSL_CERT_DIR"):
        if name in os.environ:
            env[name] = os.environ[name]
    params = StdioServerParameters(command="uvx", args=SERVER_ARGS, env=env)
    with tempfile.TemporaryFile(mode="w+") as hidden_log:
        async with stdio_client(params, errlog=hidden_log) as (read, write):
            async with ClientSession(read, write) as session:
                init = await session.initialize()
                tools = await session.list_tools()
                names = [t.name for t in tools.tools]
                if "get_sandbox_access_token" not in names:
                    raise SandboxError("Required Sandbox token tool not found")
                report = {"timestampUtc": datetime.now(UTC).isoformat(), "server": init.serverInfo.model_dump(),
                          "protocolVersion": init.protocolVersion, "tools": names,
                          "transport": "stdio", "sandboxApiExecuted": False,
                          "packages": {"mcp-server-plaid":"0.1.1","plaid-python":"47.0.0"}}
                if probe:
                    report["scope"] = "local initialization and tool discovery only; no credentials or remote API calls"
                    return report
                result = await session.call_tool("get_sandbox_access_token", {"initial_products": "transactions",
                                                  "webhook": "", "customized_account_data": ""})
                if result.isError:
                    raise SandboxError("MCP Sandbox token tool failed")
                # The official tool returns a token and item id in its text result. Neither is logged.
                text = "\n".join(x.text for x in result.content if getattr(x, "type", None) == "text")
                match = re.search(r"Access Token:\s*(access-sandbox-[A-Za-z0-9-]+)", text)
                if not match:
                    raise SandboxError("MCP did not return a valid Sandbox token")
                token = match.group(1)
    assert credentials is not None
    end = date.today()
    start = end - timedelta(days=90)
    account_result = api("/accounts/get", credentials, token)
    balance_result = api("/accounts/balance/get", credentials, token)
    rows = read_transactions(credentials, token, start, end)
    report.update({"sandboxApiExecuted": True, "source": HOST, "itemCreatedVia": "get_sandbox_access_token (MCP)",
                   "readEndpoints": ["/accounts/get", "/accounts/balance/get", "/transactions/get"],
                   "dateRange": [start.isoformat(), end.isoformat()],
                   "accountCount": len(account_result["accounts"]),
                   "balanceCount": len(balance_result["accounts"]), "transactionCount": len(rows),
                   "balances": [{"type": a.get("type"), "subtype": a.get("subtype"),
                        "currency": a["balances"].get("iso_currency_code"),
                        "available": str(a["balances"]["available"]) if a["balances"].get("available") is not None else None,
                        "current": str(a["balances"]["current"]) if a["balances"].get("current") is not None else None}
                        for a in balance_result["accounts"]],
                   "analysis": spending_report(rows)})
    return report


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--probe", action="store_true", help="Verify local MCP protocol without API calls")
    mode.add_argument("--run", action="store_true", help="Create a test Item using default synthetic data, no webhook")
    args = parser.parse_args()
    try:
        result = asyncio.run(run(args.probe))
    except (Exception, KeyboardInterrupt) as exc:
        # Avoid traceback, raw MCP content, or credential leakage.
        reason = str(exc) if isinstance(exc, SandboxError) else type(exc).__name__
        parser.exit(1, "Sandbox verification did not complete: " + reason + "\n")
    print(json.dumps(result, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
