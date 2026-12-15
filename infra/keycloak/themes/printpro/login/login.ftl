<#import "template.ftl" as layout>
<#import "social.ftl" as social_>
<@layout.registrationLayout displayMessage=!messagesPerField.existsError('username','password') displayInfo=realm.password && realm.registrationAllowed && !registrationDisabled??; section>
    <#if section = "header">
        ${msg("ppSignIn")}
    <#elseif section = "form">
        <#if realm.password>
            <form id="kc-form-login" class="pp-form" onsubmit="login.disabled = true; return true;" action="${url.loginAction}" method="post" novalidate>
                <#if !usernameHidden??>
                    <div class="pp-field">
                        <label for="username" class="pp-label"><#if !realm.loginWithEmailAllowed>${msg("username")}<#elseif !realm.registrationEmailAsUsername>${msg("usernameOrEmail")}<#else>${msg("ppEmail")}</#if></label>
                        <input tabindex="1" id="username" class="pp-input<#if messagesPerField.existsError('username','password')> pp-invalid</#if>" name="username" value="${(login.username!'')}"
                               type="<#if realm.registrationEmailAsUsername>email<#else>text</#if>" autofocus autocomplete="username" placeholder="example@email.com"
                               aria-invalid="<#if messagesPerField.existsError('username','password')>true</#if>" />
                    </div>
                </#if>

                <div class="pp-field">
                    <label for="password" class="pp-label">${msg("ppPassword")}</label>
                    <div class="pp-input-group">
                        <input tabindex="2" id="password" class="pp-input<#if messagesPerField.existsError('username','password')> pp-invalid</#if>" name="password" type="password" autocomplete="current-password" placeholder="${msg('ppPasswordPlaceholder')}"
                               aria-invalid="<#if messagesPerField.existsError('username','password')>true</#if>" />
                        <button class="pp-eye" type="button" aria-label="${msg('showPassword')}" aria-controls="password" data-password-toggle
                                data-icon-show="pp-icon-eye" data-icon-hide="pp-icon-eye-off" data-label-show="${msg('showPassword')}" data-label-hide="${msg('hidePassword')}">
                            <i class="pp-icon-eye" aria-hidden="true"></i>
                        </button>
                    </div>
                    <#if messagesPerField.existsError('username','password')>
                        <p id="input-error" class="pp-err" aria-live="polite">${kcSanitize(messagesPerField.getFirstError('username','password'))?no_esc}</p>
                    </#if>
                </div>

                <div class="pp-options">
                    <#if realm.rememberMe && !usernameHidden??>
                        <label class="pp-remember"><input tabindex="3" id="rememberMe" name="rememberMe" type="checkbox" <#if login.rememberMe??>checked</#if>> ${msg("ppRememberMe")}</label>
                    <#else><span></span></#if>
                    <#if realm.resetPasswordAllowed>
                        <a tabindex="5" href="${url.loginResetCredentialsUrl}" class="pp-link">${msg("ppForgot")}</a>
                    </#if>
                </div>

                <input type="hidden" id="id-hidden-input" name="credentialId" <#if auth.selectedCredential?has_content>value="${auth.selectedCredential}"</#if>/>
                <button tabindex="4" class="pp-btn pp-btn-primary" name="login" id="kc-login" type="submit">${msg("ppSignIn")}</button>
            </form>
        </#if>
        <script type="module" src="${url.resourcesPath}/js/passwordVisibility.js"></script>
    <#elseif section = "socialProviders">
        <#if realm.password><@social_.buttons/></#if>
    <#elseif section = "info">
        <#if realm.password && realm.registrationAllowed && !registrationDisabled??>
            <a tabindex="6" href="${url.registrationUrl}" class="pp-btn pp-btn-outline">${msg("ppCreateAccount")}</a>
            <p class="pp-note">${msg("ppCreateAccountNote")}</p>
        </#if>
    </#if>
</@layout.registrationLayout>
