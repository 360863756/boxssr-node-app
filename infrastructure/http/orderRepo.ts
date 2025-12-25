import { Service } from 'typedi';
import { logger } from '@vendor/logger';
import { request } from './baseRequest';

export const REPO_HTTP_ORDER_INTERFACE = 'repoOrderInterface';

export interface orderInterface{
    [key: string]: any
}

export interface repoOrderInterface {
    getOrder(orderToken: string): Promise<orderInterface>
}

@Service(REPO_HTTP_ORDER_INTERFACE)
class repo implements repoOrderInterface{
    async getOrder(orderToken: string): Promise<orderInterface> {
        try {
            const res = await request<any>({
                url: '/api/get_order_detail',
                method: 'GET',
                params: {
                    order_token: orderToken
                }
            });
            
            return res.data;
        } catch(e) {
            logger.error(`获取订单详情失败!!${e}`);
            return {};
        }
    }
}