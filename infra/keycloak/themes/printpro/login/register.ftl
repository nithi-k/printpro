<#import "template.ftl" as layout>
<#import "social.ftl" as social_>
<@layout.registrationLayout displayMessage=messagesPerField.exists('global') displayInfo=true; section>
    <#if section = "header">
        ${msg("ppRegisterTitle")}
    <#elseif section = "form">
        <form id="kc-register-form" class="pp-form" action="${url.registrationAction}" method="post" novalidate>
            <div class="pp-row">
                <div class="pp-field">
                    <label for="firstName" class="pp-label">${msg("ppFirstName")}</label>
                    <input id="firstName" name="firstName" class="pp-input<#if messagesPerField.existsError('firstName')> pp-invalid</#if>" value="${(register.formData.firstName!'')}" autocomplete="given-name" />
                    <#if messagesPerField.existsError('firstName')><p class="pp-err">${kcSanitize(messagesPerField.get('firstName'))?no_esc}</p></#if>
                </div>
                <div class="pp-field">
                    <label for="lastName" class="pp-label">${msg("ppLastName")}</label>
                    <input id="lastName" name="lastName" class="pp-input<#if messagesPerField.existsError('lastName')> pp-invalid</#if>" value="${(register.formData.lastName!'')}" autocomplete="family-name" />
                    <#if messagesPerField.existsError('lastName')><p class="pp-err">${kcSanitize(messagesPerField.get('lastName'))?no_esc}</p></#if>
                </div>
            </div>
            <div class="pp-field">
                <label for="email" class="pp-label">${msg("ppEmail")}</label>
                <input id="email" name="email" type="email" class="pp-input<#if messagesPerField.existsError('email')> pp-invalid</#if>" value="${(register.formData.email!'')}" autocomplete="email" placeholder="example@email.com" />
                <#if messagesPerField.existsError('email')><p class="pp-err">${kcSanitize(messagesPerField.get('email'))?no_esc}</p></#if>
            </div>
            <#if !realm.registrationEmailAsUsername>
                <div class="pp-field">
                    <label for="username" class="pp-label">${msg("username")}</label>
                    <input id="username" name="username" class="pp-input<#if messagesPerField.existsError('username')> pp-invalid</#if>" value="${(register.formData.username!'')}" autocomplete="username" />
                    <#if messagesPerField.existsError('username')><p class="pp-err">${kcSanitize(messagesPerField.get('username'))?no_esc}</p></#if>
                </div>
            </#if>
            <#if passwordRequired??>
                <div class="pp-field">
                    <label for="password" class="pp-label">${msg("ppPassword")}</label>
                    <div class="pp-input-group">
                        <input type="password" id="password" name="password" class="pp-input<#if messagesPerField.existsError('password','password-confirm')> pp-invalid</#if>" autocomplete="new-password" placeholder="${msg('ppPasswordMin')}" />
                        <button class="pp-eye" type="button" aria-label="${msg('showPassword')}" aria-controls="password" data-password-toggle
                                data-icon-show="pp-icon-eye" data-icon-hide="pp-icon-eye-off" data-label-show="${msg('showPassword')}" data-label-hide="${msg('hidePassword')}"><i class="pp-icon-eye" aria-hidden="true"></i></button>
                    </div>
                    <#if messagesPerField.existsError('password')><p class="pp-err">${kcSanitize(messagesPerField.get('password'))?no_esc}</p></#if>
                </div>
                <div class="pp-field">
                    <label for="password-confirm" class="pp-label">${msg("ppConfirmPassword")}</label>
                    <div class="pp-input-group">
                        <input type="password" id="password-confirm" name="password-confirm" class="pp-input<#if messagesPerField.existsError('password-confirm')> pp-invalid</#if>" autocomplete="new-password" />
                        <button class="pp-eye" type="button" aria-label="${msg('showPassword')}" aria-controls="password-confirm" data-password-toggle
                                data-icon-show="pp-icon-eye" data-icon-hide="pp-icon-eye-off" data-label-show="${msg('showPassword')}" data-label-hide="${msg('hidePassword')}"><i class="pp-icon-eye" aria-hidden="true"></i></button>
                    </div>
                    <#if messagesPerField.existsError('password-confirm')><p class="pp-err">${kcSanitize(messagesPerField.get('password-confirm'))?no_esc}</p></#if>
                </div>
            </#if>
            <#if recaptchaRequired?? && (recaptchaVisible!false)>
                <div class="pp-field"><div class="g-recaptcha" data-size="compact" data-sitekey="${recaptchaSiteKey}" data-action="${recaptchaAction}"></div></div>
            </#if>
            <p class="pp-note">${msg("ppNoReuse")}</p>
            <button class="pp-btn pp-btn-primary" type="submit">${msg("ppCreateAccountButton")}</button>
        </form>
        <script type="module" src="${url.resourcesPath}/js/passwordVisibility.js"></script>
    <#elseif section = "socialProviders">
        <@social_.buttons/>
    <#elseif section = "info">
        <p class="pp-note pp-note-top">${msg("ppHaveAccount")}</p>
        <a href="${url.loginUrl}" class="pp-btn pp-btn-outline">${msg("ppSignIn")}</a>
    </#if>
</@layout.registrationLayout>
