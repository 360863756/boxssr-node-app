import { X_BIZCTX_CC, X_BIZCTX_CITY, X_BIZCTX_COUNTRY, X_BIZCTX_STATE } from 'config';
import Container, { Service } from 'typedi';

export const RENDER_USER_LOCATION_INTERFACE = 'RenderUserLocationInterface';

export interface RenderUserLocationInterface {
    getCountryCode(): string; // 获取国家code
    getCountryName(): string; // 获取国家名称
    getStateName(): string; // 获取国家州省
    getCityName(): string; // 获取国家城市
}

@Service(RENDER_USER_LOCATION_INTERFACE)
export class RenderUserLocation implements RenderUserLocationInterface {
    getCountryCode(): string {
        return Container.get<string>(X_BIZCTX_CC) || '';
    }

    getCountryName(): string {
        return Container.get<string>(X_BIZCTX_COUNTRY) || '';
    }

    getStateName(): string {
        return Container.get<string>(X_BIZCTX_STATE) || '';
    }

    getCityName(): string {
        return Container.get<string>(X_BIZCTX_CITY) || '';
    }
}