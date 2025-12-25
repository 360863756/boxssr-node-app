import { ROUTER_MAP } from 'config';
import { RENDER_INTERFACE, renderInterface, renderDataInterface } from 'service/render';
import { RENDER_SITE_INTERFACE, pageParams, renderSiteInterface } from 'service/render/site';
import { RENDER_USER_INTERFACE, renderUserInterface } from 'service/render/user';
import { Inject, Service } from 'typedi';

export const CUSTOMIZE_INTERFACE = 'customizeInterface';

export interface customizeInterface {
    render(url: string): Promise<string>;
    preview(url: string, config: pageParams): Promise<string>;
}

@Service(CUSTOMIZE_INTERFACE)
export class customize implements customizeInterface {
    @Inject(RENDER_INTERFACE) private readonly templateRender: renderInterface;

    @Inject(RENDER_SITE_INTERFACE) private readonly site: renderSiteInterface;

    @Inject(RENDER_USER_INTERFACE) private readonly user: renderUserInterface;

    async render(url: ROUTER_MAP): Promise<string> {
    
        const [headerConfig, footerConfig, pageConfig, globalConfig] = await Promise.all([
            this.site.getHeaderConfig(),
            this.site.getFooterConfig(),
            this.site.getPageConfig(url),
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
      
        const isMultiLanguage = await this.site.isMultiLanguage();
        const supportLanguage = await this.site.getSupportLanguage();
        const isMultiCurrency = await this.site.isMultiCurrency();
      
        const customCode = await this.site.getCustomCode(url);

        const currencyRate = await this.site.getSiteCurrency();
        const userInfo = await this.user.getUserInfo();
      
        const preRenderCode = this.templateRender.preRender(customCode, {});
      
        const data: renderDataInterface = {
            headerConfig,
            footerConfig,
            pageConfig,
            globalConfig,
            currentLanguage: lang,
            isMultiLanguage,
            supportLanguage,
            isMultiCurrency, 
            isIE,
            isCanBuy, 
            siteID, 
            fullDomain, 
            seoInfo, 
            lang,
            currencyRate,
            userInfo,
        };
        return this.templateRender.render(url, data, preRenderCode);
    }

    async preview(url: ROUTER_MAP, config: pageParams): Promise<string> {
        const { globalConfig, pageConfig, headerConfig, footerConfig } = config;
    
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

        const currencyRate = await this.site.getSiteCurrency();
        const userInfo = await this.user.getUserInfo();
        const isMultiLanguage = await this.site.isMultiLanguage();
        const supportLanguage = await this.site.getSupportLanguage();
        const isMultiCurrency = await this.site.isMultiCurrency();

        const data: renderDataInterface = {
            headerConfig,
            footerConfig,
            pageConfig,
            globalConfig,
            currentLanguage: lang,
            isMultiLanguage,
            supportLanguage,
            isMultiCurrency, 
            isIE,
            isCanBuy, 
            siteID, 
            fullDomain, 
            seoInfo, 
            lang,
            currencyRate,
            userInfo,
        };
        return this.templateRender.render(url, data);
    }
}