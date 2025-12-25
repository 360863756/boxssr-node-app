import { Service } from 'typedi';
import { logger } from '@vendor/logger';
import { request } from './baseRequest';

export const REPO_HTTP_SITE_INTERFACE = 'repoHttpSiteInterface';

export interface CurrencyRate {
    Value?: string;
    Finance?: number;
    Symbol?: string;
    Position?: string;
}

export interface siteSettingInterface {
    ShopID?: string; // 用户唯一ID
    SiteID?: string; // 站点唯一ID
    SiteType?: string; // 站点类型 A | B
    PaypalEnabled?: boolean; // paypal开启状态
    InsuranceEnabled?: boolean; // 运费险状态
    CanBuy?: boolean; // 炮灰品是否可购买
    MultiCurrency?: boolean; // 多货币状态
    MultiLanguage?: boolean; // 多语言状态
    LandingCoupon?: boolean; // 落地页优惠券弹窗
    LandingCouponTime?: number; // 落地页优惠券弹窗倒计时 
    EnableComment?: boolean; // 评论开启状态
    SupportLang?: string[]; // 支持语言
    SupportCurrency?: CurrencyRate[]; // 支持的货币
    LanguageCode?: string; // 语言
    TimeZone?: string; // 时区
    Title?: string;
    Keywords?: string;
    Description?: string;
    ShareImg?: string
}

interface DomainID {
    Domain?: string;
    ID?: number;
}
export interface siteMultiPayDomainInterface {
    Type?: string;
    UID?: string;
    Paypal?: DomainID;
    Stripe?: DomainID;
    Square?: DomainID;
    Nmi?: DomainID;
}

export interface Zone {
    continent: string
    country: string
    country_code: string
    states: string [] 
    entire_states: boolean
}

export interface sitePageConfigInterface {
    globalConfig?: any
    pageConfig?: any
}
export interface Submenu {
    ID?: number;
    Title?: string;
    Type?: string;
    URL?: string;
    MenuID?: number;
    ParentID?: number;
    Sort?: number;
    Expanded?: boolean;
}

export interface submenuListInterface {
    Items?: Submenu[];
}



export interface repoSiteInterface {
    getCustomCode(url: string): Promise<string>
    getSetting(): Promise<siteSettingInterface>;
    getPageConfig(url: string): Promise<sitePageConfigInterface>
    getUndeliverableZones(): Promise<Zone[]>
    getCoupon(): Promise<any>
    getListSubmenu(MenuID: number): Promise<submenuListInterface>;
    getGlobalSave() : Promise<any>;
}

@Service(REPO_HTTP_SITE_INTERFACE)
class repo implements repoSiteInterface {

    async getGlobalSave(): Promise<any> {
        try {
            const res = await request<any>({
                url: '/api/get_global_save',
                method: 'GET'
            });
            
            return res.data;
        } catch(e) {
            logger.error(`获取全局优惠失败!!${e}`);
            return {};
        }
    }

    async getSetting(): Promise<siteSettingInterface> {
        try {
            const response = await request<any>({
                url: '/api/site_setting_info',
                method: 'GET',
            });
            
            return response.data;
        } catch(e) {
            logger.error(`获取站点设置失败！！${e}}`);
            return {};
        }
    }

    async getPageConfig(url: string): Promise<sitePageConfigInterface> {
        try {
            const response = await request<any>({
                url: '/api/page_config',
                method: 'GET',
                params: {
                    url
                }
            });
            
            return response.data;
        } catch(e) {
            logger.error(`获取页面配置失败！！${e}}`);
            return {};
        }
    }

    async getUndeliverableZones(): Promise<Zone[]> {
        try {
            const response = await request<any>({
                url: '/api/undeliverable_zones',
                method: 'GET',
            });
            
            return response.data;
        } catch(e) {
            logger.error(`获取不可配送国家失败！！${e}}`);
            return [];
        }
    }

    async getCustomCode(url: string): Promise<string> {
        try {
            const response = await request<any>({
                url: '/api/custom_code',
                method: 'GET',
                params: {
                    url
                }
            });
            
            return response.data;
        } catch(e) {
            logger.error(`获取自定义代码失败！！${e}}`);
            return '';
        }
    }

    async getCoupon(): Promise<any> {
        try {
            const res = await request<any>({
                url: '/api/get_coupon',
                method: 'GET'
            });

            return res.data;
        } catch (e) {
            logger.error(`获取优惠券失败!!${e}`);
            return {};
        }
    }

    async getListSubmenu(MenuID: number): Promise<submenuListInterface> {
        try {
            const res = await request<any>({
                url: '/api/sub_menu',
                method: 'GET',
                params: {
                    menu_id: MenuID
                }
            });
            
            return res.data;
        } catch(e) {
            logger.error(`获取导航菜单失败!!${e}`);
            return {};
        }
    }
}