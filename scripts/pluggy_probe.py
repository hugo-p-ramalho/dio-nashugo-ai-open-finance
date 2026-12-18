"""Read-only Pluggy documentation MCP evidence (no API key, no financial data)."""
import json
import subprocess
import tempfile
from datetime import datetime, timezone
from pathlib import Path

URL = "https://mcp.pluggy.ai/mcp"
VERSION = "2025-03-26"

class Pluggy:
    def __init__(self):
        self.sid = None
        self.version = VERSION

    def send(self, method, params=None, ident=None):
        msg = {"jsonrpc": "2.0", "method": method}
        if params is not None:
            msg["params"] = params
        if ident is not None:
            msg["id"] = ident
        with tempfile.TemporaryDirectory() as directory:
            headers = Path(directory) / "headers"
            body = Path(directory) / "body"
            cmd = ["curl", "--silent", "--show-error", "--max-time", "90",
                   "--fail-with-body", "-X", "POST", URL,
                   "-H", "Content-Type: application/json",
                   "-H", "Accept: application/json, text/event-stream",
                   "-H", f"MCP-Protocol-Version: {self.version}",
                   "-D", str(headers), "-o", str(body), "--data", json.dumps(msg)]
            if self.sid:
                cmd += ["-H", f"Mcp-Session-Id: {self.sid}"]
            subprocess.run(cmd, check=True)
            for line in headers.read_text().splitlines():
                key, sep, val = line.partition(":")
                if sep and key.lower() == "mcp-session-id":
                    self.sid = val.strip()
            raw = body.read_text().strip()
        if ident is None:
            return None
        candidates = [line[5:].strip() for line in raw.splitlines() if line.startswith("data:")]
        if raw.startswith("{"):
            candidates.append(raw)
        for entry in candidates:
            response = json.loads(entry)
            if response.get("id") == ident:
                if "error" in response:
                    raise RuntimeError(f"MCP error {response['error'].get('code')}: {response['error'].get('message')}")
                return response["result"]
        raise RuntimeError(f"No matching JSON-RPC response for {method}")

def main():
    p = Pluggy()
    init = p.send("initialize", {"protocolVersion": VERSION, "capabilities": {},
                  "clientInfo": {"name": "nashugo-dio", "version": "1.0.0"}}, 1)
    p.version = init["protocolVersion"]
    p.send("notifications/initialized")
    tools = p.send("tools/list", {}, 2)["tools"]
    operations = ["items-create", "accounts-list", "transactions-list",
                  "transactions-list-by-cursor", "account-balance-get"]
    evidence = {"timestampUtc": datetime.now(timezone.utc).isoformat(),
                "url": URL, "server": init["serverInfo"], "protocolVersion": p.version,
                "toolCount": len(tools), "tool": "get_api_endpoint",
                "documentedEndpoints": []}
    for index, operation in enumerate(operations, 3):
        response = p.send("tools/call", {"name": "get_api_endpoint",
                         "arguments": {"operationId": operation}}, index)
        if response.get("isError"):
            raise RuntimeError(f"Documentation lookup failed: {operation}")
        endpoint = response.get("structuredContent", {}).get("result")
        if not endpoint:
            endpoint = json.loads(response["content"][0]["text"])
        evidence["documentedEndpoints"].append({
            "operationId": endpoint["operationId"], "method": endpoint["method"],
            "path": endpoint["path"],
            "queryParameters": [param["name"] for param in endpoint.get("parameters", [])
                                if param.get("in") == "query"],
            "deprecated": "deprecated" in endpoint.get("description", "").lower()
        })
    print(json.dumps(evidence, ensure_ascii=False, indent=2), flush=True)


if __name__ == "__main__":
    main()
