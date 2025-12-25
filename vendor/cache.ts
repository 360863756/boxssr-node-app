import Cache from 'node-cache';

const cache = new Cache({
    stdTTL: 0,
    checkperiod: 600
});


export default cache;