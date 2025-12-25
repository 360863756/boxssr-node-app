import axios from 'axios';
import crypto from 'crypto';

const secret = 'SEC7f05a644022af30def8fd97e896a4992446a29416e5857bdbd0d8f452889c195';
const host = 'https://oapi.dingtalk.com/robot/send?access_token=5033edbd93bf9aa9cff96ffa9dceaacf6eaa03d0b0d4a90a3ff2ce702a03ceed';

function sendMessage(title: string, content: string): Promise<void> {
    return new Promise(resolve => {
        if (process.env.NODE_ENV !== 'development') {
            const data = {
                msgtype: 'markdown',
                markdown: {
                    title,
                    text: `### **【ssr-api监控报警】**\n\n ### **标题**：${title} \n\n **内容**：${content} \n\n`
                }
            };
            const hmac = crypto.createHmac('sha256', secret);
            const timestamp = Date.now();
            
            hmac.update(`${timestamp}\n${secret}`);

            const sign = hmac.digest('base64');

            axios({
                url: `${host}&timestamp=${timestamp}&sign=${sign}`,
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                data: JSON.stringify(data)
            })
                .then(() => {
                    resolve();
                })
                .catch(err => {
                    console.log(err);
                    resolve();
                });
        } else {
            resolve();
        }
    });
}

export default sendMessage;