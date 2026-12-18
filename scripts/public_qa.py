"""End-to-end QA for the educational public prototype (no credentials, no real data)."""
import re
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

URL = "https://nashugo-ai-dio.lovable.app/"
OUT = Path("qa-evidence")
OUT.mkdir(exist_ok=True)

def assert_width(page):
    assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 2"), "Horizontal page overflow"

def exercise(browser, mobile):
    kind = "mobile" if mobile else "desktop"
    context = browser.new_context(
        viewport={"width": 390, "height": 844} if mobile else {"width": 1366, "height": 900},
        is_mobile=mobile, has_touch=mobile, device_scale_factor=1, locale="pt-BR",
        color_scheme="light",
    )
    page = context.new_page()
    page.set_default_timeout(20000)
    try:
        page.goto(URL, wait_until="domcontentloaded", timeout=60000)
        expect(page.get_by_role("note", name="Aviso de demonstração")).to_contain_text("dados fictícios")
        log = page.get_by_role("log", name="Mensagens da conversa")
        expect(log).to_be_visible()
        assert_width(page)

        page.get_by_role("button", name="Quanto tenho disponível?", exact=True).click()
        expect(log).to_contain_text("R$ 15.000,00")
        question = page.get_by_label("Sua pergunta")
        question.fill("Qual a dívida do cartão?")
        question.press("Enter")
        expect(log).to_contain_text("R$ 2.050,00")
        question.fill("linha um")
        question.press("Shift+Enter")
        question.type("linha dois")
        expect(question).to_have_value("linha um\nlinha dois")
        question.fill("qual o sentido da vida")
        page.get_by_role("button", name="Enviar pergunta").click()
        expect(log).to_contain_text("Não entendi essa pergunta")
        question.fill("gastos em janeiro")
        page.get_by_role("button", name="Enviar pergunta").click()
        expect(log).to_contain_text("Não tenho dados")
        page.get_by_role("button", name="Mostre três padrões", exact=True).click()
        expect(log).to_contain_text("Três padrões observados")
        page.screenshot(path=str(OUT / f"{kind}-chat.png"))

        page.get_by_role("button", name="Alternar entre modo claro e escuro").click()
        expect(page.locator("html")).to_have_class(re.compile(r"\bdark\b"))
        page.get_by_role("button", name="Alternar entre modo claro e escuro").click()
        page.reload(wait_until="domcontentloaded")
        expect(log).to_contain_text("Três padrões observados")
        if mobile:
            page.get_by_role("button", name="Histórico", exact=True).click()
            page.get_by_role("dialog").get_by_role("button", name="Nova conversa").click()
        else:
            page.get_by_role("button", name="Nova conversa", exact=True).click()
        expect(log).to_contain_text("Como posso ajudar")
        if mobile:
            page.get_by_role("button", name="Histórico", exact=True).click()
            page.get_by_role("dialog").get_by_role("button", name=re.compile("^Quanto tenho disponível")).click()
        else:
            page.get_by_label("Histórico de conversas").get_by_role("button", name=re.compile("^Quanto tenho disponível")).click()
        expect(log).to_contain_text("Três padrões observados")

        if mobile:
            page.get_by_role("button", name="Painel", exact=True).click()
        panel = page.get_by_role("complementary", name="Painel financeiro")
        expect(panel).to_be_visible()
        expect(panel.get_by_role("heading", name="Gastos pagos por categoria", exact=True)).to_be_visible()
        expect(panel.get_by_role("img", name=re.compile("Gráfico de rosca dos gastos pagos por categoria"))).to_be_visible()
        expect(panel).to_contain_text("R$ 15.000,00")
        page.get_by_label("Exibir valores em dólares (USD), moeda original da amostra").click()
        expect(panel).to_contain_text("US$ 3.000,00")
        page.get_by_label("Exibir valores em reais (BRL), pela taxa demonstrativa").click()
        expect(panel).to_contain_text("R$ 15.000,00")
        assert_width(page)
        page.screenshot(path=str(OUT / f"{kind}-painel.png"))
        if mobile:
            page.get_by_role("link", name="Contas", exact=True).click()
        else:
            page.get_by_role("link", name="Contas e transações", exact=True).click()
        expect(page.get_by_role("heading", name="Contas e transações")).to_be_visible()
        query = page.get_by_label("Buscar por descrição")
        query.fill("Mercado Bom Preço")
        expect(page.get_by_text("Mercado Bom Preço", exact=True).filter(visible=True)).to_have_count(3)
        query.fill("zzzzz sem correspondencia")
        expect(page.get_by_text("Nenhuma transação da amostra corresponde a esses filtros.")).to_be_visible()
        page.get_by_role("button", name="Limpar filtros").click()
        expect(query).to_have_value("")
        assert_width(page)
        page.screenshot(path=str(OUT / f"{kind}-contas.png"))
        if mobile:
            page.get_by_role("link", name="Sobre", exact=True).click()
        else:
            page.get_by_role("link", name="Sobre e arquitetura", exact=True).click()
        expect(page.get_by_role("heading", name=re.compile("Sobre o Nashugo AI"))).to_be_visible()
        print(f"PASS {kind}: chat, keyboard, unknown, empty, patterns, history, theme, dashboard, currency, filters, routes, width", flush=True)
    finally:
        context.close()

if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        try:
            exercise(browser, False)
            exercise(browser, True)
        finally:
            browser.close()
