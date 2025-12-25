import { ROUTER_MAP } from 'config';
import { REPO_HTTP_ORDER_INTERFACE, repoOrderInterface } from 'infrastructure/http/orderRepo';
import { RENDER_INTERFACE, renderDataInterface, renderInterface } from 'service/render';
import { RENDER_SITE_INTERFACE, renderSiteInterface } from 'service/render/site';
import { RENDER_USER_INTERFACE, renderUserInterface } from 'service/render/user';
import { Inject, Service } from 'typedi';

export const ORDER_INTERFACE = 'orderInterface';

export interface orderInterface {
    render(orderToken?: string): Promise<string>;
}

@Service(ORDER_INTERFACE)
export class Order implements orderInterface {
    @Inject(RENDER_INTERFACE) private readonly templateRender: renderInterface;

    @Inject(REPO_HTTP_ORDER_INTERFACE) private readonly orderRepo: repoOrderInterface;
  
    @Inject(RENDER_SITE_INTERFACE) private readonly site: renderSiteInterface;

    @Inject(RENDER_USER_INTERFACE) private readonly user: renderUserInterface;
  
    async render(orderToken: string): Promise<string> {
        
        const [ globalConfig, headerConfig, footerConfig ] = await Promise.all([
            this.site.getGlobalConfig(),
            this.site.getHeaderConfig(),
            this.site.getFooterConfig()
        ]);
        const [ 
            fullDomain, 
            siteID,
            seoInfo, 
            language
        ] = await Promise.all([
            this.site.getFullDomain(),
            this.site.getSiteID(),
            this.site.getSeoMetaInfo(),
            this.site.getCurrentLanguage()
        ]);
        const order = await this.orderRepo.getOrder(orderToken);
        const currencyRate = await this.site.getSpecialCurrency(order.Currency);
        const isMultiLanguage = await this.site.isMultiLanguage();
        const supportLanguage = await this.site.getSupportLanguage();
        const isMultiCurrency = await this.site.isMultiCurrency();
        const userInfo = await this.user.getUserInfo();

        const data: renderDataInterface = {
            order,
            globalConfig,
            headerConfig,
            footerConfig,
            fullDomain, 
            siteID,
            seoInfo, 
            language,
            currentLanguage: language,
            isMultiLanguage,
            supportLanguage,
            isMultiCurrency, 
            currencyRate,
            userInfo,
        };

        const customCode = await this.site.getCustomCode(ROUTER_MAP.CHECKOUT_INFORMATION);
        const preRenderCode = this.templateRender.preRender(customCode, {});
        return this.templateRender.render(ROUTER_MAP.ORDER_INFORMATION, data, preRenderCode);
    }
}