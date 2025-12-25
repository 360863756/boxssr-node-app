import { ROUTER_MAP } from 'config';
import { RENDER_INTERFACE, renderDataInterface, renderInterface } from 'service/render';
import { RENDER_SITE_INTERFACE, renderSiteInterface } from 'service/render/site';
import { RENDER_USER_INTERFACE, renderUserInterface } from 'service/render/user';
import { Inject, Service } from 'typedi';

export const CONTACT_CUSTOMER_INTERFACE = 'contactCustomerInterface';

export interface contactCustomerInterface {
    render(): Promise<string>;
}

@Service(CONTACT_CUSTOMER_INTERFACE)
export class ConcatCustomer implements contactCustomerInterface {
    @Inject(RENDER_INTERFACE) private readonly templateRender: renderInterface;

    @Inject(RENDER_SITE_INTERFACE) private readonly site: renderSiteInterface;

    @Inject(RENDER_USER_INTERFACE) private readonly user: renderUserInterface;

    async render(): Promise<string> {
      
        const [headerConfig, footerConfig, globalConfig] = await Promise.all([
            this.site.getHeaderConfig(),
            this.site.getFooterConfig(),
            this.site.getGlobalConfig()
        ]);

        const [ 
            isIE,
            isCanBuy, 
            siteID, 
            fullDomain, 
            seoInfo, 
            lang
        ] = await Promise.all([
            this.site.isIE(),
            this.site.isCanBuy(),
            this.site.getSiteID(),
            this.site.getFullDomain(),
            this.site.getSeoMetaInfo(),
            this.site.getCurrentLanguage()
        ]);

        const userInfo = await this.user.getUserInfo();
        const currencyRate = await this.site.getSiteCurrency();
        const isMultiLanguage = await this.site.isMultiLanguage();
        const supportLanguage = await this.site.getSupportLanguage();
        const isMultiCurrency = await this.site.isMultiCurrency();

        const customCode = await this.site.getCustomCode(ROUTER_MAP.CONTACT_CUSTOMER);
        const preRenderCode = this.templateRender.preRender(customCode, {});
      
        const data: renderDataInterface = {
            headerConfig,
            footerConfig,
            isIE, 
            siteID,
            lang,
            currentLanguage: lang,
            isMultiLanguage,
            supportLanguage,
            isMultiCurrency, 
            globalConfig,
            isCanBuy,
            currencyRate,
            seoInfo,
            fullDomain,
            userInfo
        };
      
        return this.templateRender.render(ROUTER_MAP.CONTACT_CUSTOMER, data, preRenderCode);
    }
}
