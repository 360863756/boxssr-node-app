FROM node:16.14.0 AS builder
COPY . /usr/app     
WORKDIR /usr/app

RUN cd /usr/app && npm install -g npm@8.3.1 && npm install --legacy-peer-deps
CMD ["npm", "run", "prod"]
