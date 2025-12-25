import _ from 'lodash';
import { logger } from '@vendor/logger';
import axios, { AxiosRequestConfig } from 'axios';
import { USER_HEADERS, X_BIZCTX_DOMAIN, ORIGINAL_URL, USER_COOKIE } from 'config';
import { Container } from 'typedi';


function filterParams(object: any) {
    if (object === undefined) return undefined;
    return _.pickBy(object, (value) =>    
        (typeof value === 'number' && !Number.isNaN(value)) ||
        typeof value === 'boolean' ||
        Boolean(value)
    );
}

interface headersInterface {
    [key: string]: string;
}
export async function request<T>(config: AxiosRequestConfig): Promise<T> {
    const domain = Container.get<string>(X_BIZCTX_DOMAIN);
    const headers = Container.get<headersInterface>(USER_HEADERS);
    const originalUrl = Container.get<string>(ORIGINAL_URL);
    const cookie = Container.get<string>(USER_COOKIE);

    const defaultHeaders = {
        ...headers,
        host: domain,
        referer: `https://${domain}${originalUrl}`,
        cookie
    };

    config.params = filterParams(config.params);
    config.data = filterParams(config.data);

    const finalConfig: AxiosRequestConfig = {
        ...config,
        url: `https://${domain}${config.url}`,
        headers: {
            ...defaultHeaders,
            ...config.headers
        }
    };


    try {
        const response = await axios(finalConfig);
        return response.data;
    } catch (e) {
        logger.error(`请求异常: ${finalConfig.url}, 错误信息: ${e}, 参数: ${JSON.stringify(finalConfig)}`);
        throw e;
    }
}


