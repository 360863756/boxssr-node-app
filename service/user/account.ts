import { ROUTER_MAP }  from 'config';
import { RENDER_INTERFACE, renderDataInterface, renderInterface } from 'service/render';
import { RENDER_SITE_INTERFACE, renderSiteInterface } from 'service/render/site';
import { RENDER_USER_INTERFACE, renderUserInterface } from 'service/render/user';
import { Inject, Service } from 'typedi';

export const ACCOUNT_INTERFACE = 'accountInterface';

export interface accountInterface {
    render(): Promise<string>;
}

@Service(ACCOUNT_INTERFACE)
export class Account implements accountInterface {
    @Inject(RENDER_INTERFACE) private readonly templateRender: renderInterface;

    @Inject(RENDER_SITE_INTERFACE) private readonly site: renderSiteInterface;

    @Inject(RENDER_USER_INTERFACE) private readonly user: renderUserInterface;


    async render(): Promise<string> {

        const [headerConfig, globalConfig, footerConfig] = await Promise.all([
            this.site.getHeaderConfig(),
            this.site.getGlobalConfig(),
            this.site.getFooterConfig(),
        ]);
    
        const seoInfo = await this.site.getSeoMetaInfo();
        const siteID = await this.site.getSiteID();
        const siteType = await this.site.getSiteType();
        const currencyRate = await this.site.getSiteCurrency();
        const currentLanguage = this.site.getCurrentLanguage();
        const supportLanguage = await this.site.getSupportLanguage();
        const isMultiLanguage = await this.site.isMultiLanguage();
        const isMultiCurrency = await this.site.isMultiCurrency();
      
        const userInfo = await this.user.getUserInfo();

        const userOrder = await this.user.getUserOrder();
      
        const data: renderDataInterface = {
            headerConfig,
            footerConfig,
            globalConfig,
            seoInfo,
            siteID,
            siteType,
            currentLanguage,
            currencyRate,
            supportLanguage,
            isMultiCurrency,
            isMultiLanguage,
            userInfo,
            orders: userOrder,
        };

        const customCode = await this.site.getCustomCode(ROUTER_MAP.ACCOUNT);
        const preRenderCode = this.templateRender.preRender(customCode, {});

        return this.templateRender.render(ROUTER_MAP.ACCOUNT, data, preRenderCode);
    }

}