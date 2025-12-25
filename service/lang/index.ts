import Container, { Service } from 'typedi';
import { X_BIZCTX_LANGUAGE } from 'config';

import arLang from './lang-ar';
import deLang from './lang-de';
import enLang from './lang-en';
import esLang from './lang-es';
import frLang from './lang-fr';
import itLang from './lang-it';
import nlLang from './lang-nl';
import plLang from './lang-pl';
import ptLang from './lang-pt';
import svLang from './lang-sv';

export const LANG_INTERFACE = 'langInterface';

export interface langInterface {
    getText(key: string): string;
}

export const enum LangCode {
    AR = 'ar', // 阿拉伯语
    DE = 'de', // 德语
    EN = 'en', // 英语
    ES = 'es', // 西班牙
    FR = 'fr', // 法语
    IT = 'it', // 意大利
    NL = 'nl', // 荷兰
    PL = 'pl', // 波兰
    PT = 'pt', // 葡萄牙
    SV = 'sv'  // 瑞典
}

@Service(LANG_INTERFACE)
export class Lang implements langInterface {
    getText(key: string): string {
        const code = Container.get<string>(X_BIZCTX_LANGUAGE) ?? 'en';

        switch(code) {
            case LangCode.AR:
                return arLang[key] ?? '';
            case LangCode.DE:
                return deLang[key] ?? '';
            case LangCode.EN:
                return enLang[key] ?? '';
            case LangCode.ES:
                return esLang[key] ?? '';
            case LangCode.FR:
                return frLang[key] ?? '';
            case LangCode.IT:
                return itLang[key] ?? '';
            case LangCode.NL:
                return nlLang[key] ?? '';
            case LangCode.PL:
                return plLang[key] ?? '';
            case LangCode.PT:
                return ptLang[key] ?? '';
            case LangCode.SV:
                return svLang[key] ?? '';
            default:
                return enLang[key];
        }
    }
}
