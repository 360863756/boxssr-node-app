import 'reflect-metadata';
import express from 'express';
import bodyParser from 'body-parser';
import { useContainer as useContainerRoutingControllers, useExpressServer } from 'routing-controllers';
import { Container } from 'typedi';
import dotEnv from 'dotenv';
import { logger } from '@vendor/logger';
import sendMessage from '@vendor/dingTalk';

import { HttpErrorMiddleware } from './middleware/error';
import { LoggingMiddleware } from './middleware/logging';

import { CustomizeController } from './controller/customizeController';
import { HomeController } from './controller/homeController';
import { CategoryController } from './controller/categoryController';
import { ProductController } from './controller/productController';
import { CartController } from './controller/cartController';
import { CheckoutController } from './controller/checkoutController';
import { SearchController } from './controller/searchController';
import { ContactController } from './controller/contactController';
import { OrderController } from './controller/orderController';
import { UserController } from './controller/userController';

dotEnv.config();

const app = express();
app.set('etag', false);
app.use(bodyParser.json({ limit: '10mb', type: 'application/json' }));
app.use(bodyParser.urlencoded({ limit: '10mb', extended: true }));

useExpressServer(app, {
    controllers: [
        HomeController,
        CategoryController,
        ProductController,
        CartController,
        CheckoutController,
        SearchController,
        OrderController,
        ContactController,
        CustomizeController,
        UserController
    ],
    middlewares: [HttpErrorMiddleware, LoggingMiddleware],
    defaultErrorHandler: false,
});

useContainerRoutingControllers(Container);

app.listen(3000, () => {
    console.log('Example app listening on port 3000!');
});

process.on('uncaughtException', (err, origin) => {
    const errMsg = `uncaughtException 全局异常\n捕获的异常：${err}\n异常的来源：${origin}`;
    logger.error(errMsg);
    sendMessage('全局异常uncaughtException', errMsg);
});

process.on('unhandledRejection', (err, origin) => {
    const errMsg = `unhandledRejection Promise未绑定异常\n捕获的异常：${err}\n异常的来源：${origin}`;
    logger.error(errMsg);
    sendMessage('全局异常unhandledRejection', errMsg);
});
