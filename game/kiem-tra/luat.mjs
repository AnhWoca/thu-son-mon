// Nạp luật cảnh giới từ tệp số, giống lúc game mở. Phép thử nào đụng tới bản lưu hay sức người chơi thì import tệp này trước.
import fs from 'node:fs';
import { napLuat } from '../js/so-lieu.js';
napLuat(JSON.parse(fs.readFileSync(new URL('../du-lieu/canh-gioi.json', import.meta.url))));
