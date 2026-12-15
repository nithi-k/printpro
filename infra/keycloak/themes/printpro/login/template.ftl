<#macro registrationLayout bodyClass="" displayInfo=false displayMessage=true displayRequiredFields=false>
<!DOCTYPE html>
<html lang="${lang}">
<head>
    <meta charset="utf-8">
    <#if properties.meta?has_content>
        <#list properties.meta?split(' ') as meta>
            <meta name="${meta?split('==')[0]}" content="${meta?split('==')[1]}"/>
        </#list>
    </#if>
    <title>PrintPro — ${msg("loginAccountTitle")}</title>
    <link rel="icon" href="${url.resourcesPath}/img/logo.png" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&family=Sarabun:wght@400;600;700&display=swap" rel="stylesheet" />
    <#if properties.styles?has_content>
        <#list properties.styles?split(' ') as style>
            <link href="${url.resourcesPath}/${style}?v=${properties.ppVersion!'1'}" rel="stylesheet" />
        </#list>
    </#if>
    <script type="importmap">{ "imports": { "rfc4648": "${url.resourcesCommonPath}/vendor/rfc4648/rfc4648.js" } }</script>
    <#if scripts??>
        <#list scripts as script>
            <script src="${script}" type="text/javascript"></script>
        </#list>
    </#if>
    <script type="module">
        import { startSessionPolling } from "${url.resourcesPath}/js/authChecker.js";
        startSessionPolling("${url.ssoLoginInOtherTabsUrl?no_esc}");
    </script>
    <#if authenticationSession??>
        <script type="module">
            import { checkAuthSession } from "${url.resourcesPath}/js/authChecker.js";
            checkAuthSession("${authenticationSession.authSessionIdHash}");
        </script>
    </#if>
</head>
<body class="pp-body ${bodyClass}" data-page-id="login-${pageId}">
<header class="pp-top">
    <#assign ppLang = (locale.currentLanguageTag)!'en'>
    <#assign shop = (properties.shopUrl!'') + "/" + (ppLang?starts_with("th")?then("th", "en"))>
    <a href="${shop}/" aria-label="${msg('ppShop')}"><img src="${url.resourcesPath}/img/logo.png" alt="PrintPro" class="pp-logo" /></a>
    <#if realm.internationalizationEnabled && locale.supported?size gt 1>
        <nav class="pp-lang" aria-label="Language">
            <#list locale.supported as l>
                <a href="${l.url}" class="<#if l.languageTag == ppLang>is-on</#if>" lang="${l.languageTag}">${l.languageTag?upper_case}</a>
            </#list>
        </nav>
    </#if>
</header>

<main class="pp-main">
    <div class="pp-head">
        <h1 id="kc-page-title" class="pp-title"><#nested "header"></h1>
    </div>

    <#if auth?has_content && auth.showUsername() && !auth.showResetCredentials()>
        <#nested "show-username">
        <div id="kc-username" class="pp-username">
            <span id="kc-attempted-username">${auth.attemptedUsername}</span>
            <a id="reset-login" href="${url.loginRestartFlowUrl}">${msg("restartLoginTooltip")}</a>
        </div>
    </#if>

    <div class="pp-grid<#if displayInfo> pp-grid-2</#if>">
        <section class="pp-col">
            <#if displayMessage && message?has_content && (message.type != 'warning' || !isAppInitiatedAction??)>
                <div class="pp-alert pp-alert-${message.type}" role="alert">
                    <span class="pp-alert-icon" aria-hidden="true">!</span>
                    <span class="pp-alert-text">${kcSanitize(message.summary)?no_esc}</span>
                </div>
            </#if>

            <#nested "socialProviders">

            <#nested "form">

            <#if auth?has_content && auth.showTryAnotherWayLink()>
                <form id="kc-select-try-another-way-form" action="${url.loginAction}" method="post" class="pp-another">
                    <input type="hidden" name="tryAnotherWay" value="on"/>
                    <a href="#" id="try-another-way" onclick="document.forms['kc-select-try-another-way-form'].requestSubmit();return false;">${msg("doTryAnotherWay")}</a>
                </form>
            </#if>
        </section>

        <#if displayInfo>
            <aside id="kc-info" class="pp-col pp-info">
                <#nested "info">
            </aside>
        </#if>
    </div>
</main>

<footer class="pp-foot">
    <nav>
        <a href="${shop}/pages/terms-conditions/">${msg("ppTerms")}</a>
        <span aria-hidden="true">|</span>
        <a href="${shop}/pages/privacy-policy/">${msg("ppPrivacy")}</a>
    </nav>
    <p>© PrintPro by Chaiyaboon Brothers Group</p>
</footer>
</body>
</html>
</#macro>
