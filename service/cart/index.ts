import { ROUTER_MAP } from 'config';
import { RENDER_INTERFACE, renderDataInterface, renderInterface } from 'service/render';
import { RENDER_SITE_INTERFACE, renderSiteInterface } from 'service/render/site';
import { RENDER_USER_INTERFACE, renderUserInterface } from 'service/render/user';
import { Inject, Service } from 'typedi';

export const CART_INTERFACE = 'cartInterface';

export interface cartInterface {
    render(): Promise<string>;
}

@Service(CART_INTERFACE)
export class Cart implements cartInterface {
    @Inject(RENDER_INTERFACE) private readonly templateRender: renderInterface;

    @Inject(RENDER_SITE_INTERFACE) private readonly site: renderSiteInterface;
  
    @Inject(RENDER_USER_INTERFACE) private readonly user: renderUserInterface;

    async render(): Promise<string> {

        const [headerConfig, globalConfig, footerConfig] = await Promise.all([
            this.site.getHeaderConfig(),
            this.site.getGlobalConfig(),
            this.site.getFooterConfig(),
        ]);

        const userInfo = await this.user.getUserInfo();
        const seoInfo = await this.site.getSeoMetaInfo();
        const currencyRate = await this.site.getSiteCurrency();
        const siteType = await this.site.getSiteType();
        const siteID = await this.site.getSiteID();
        const currentLanguage = this.site.getCurrentLanguage();
        const isMultiLanguage = await this.site.isMultiLanguage();
        const supportLanguage = await this.site.getSupportLanguage();
        const isMultiCurrency = await this.site.isMultiCurrency();
        const data: renderDataInterface = {
            headerConfig,
            footerConfig,
            globalConfig,
            currencyRate,
            seoInfo,
            siteType,
            siteID,
            currentLanguage,
            isMultiLanguage,
            isMultiCurrency,
            supportLanguage,
            userInfo,
        };

        const customCode = await this.site.getCustomCode(ROUTER_MAP.CATEGORY);
        const preRenderCode = this.templateRender.preRender(customCode, {});


        return this.templateRender.render(ROUTER_MAP.CART, data, preRenderCode);
    }
}
