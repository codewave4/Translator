/* پرچم‌ها داخل خودِ باندل برنامه‌اند (data URI) تا هیچ‌وقت جدا لود نشوند و همیشه نمایش داده شوند */
import irSvg from "../assets/flags/ir.svg?raw";
import gbSvg from "../assets/flags/gb.svg?raw";
import cnSvg from "../assets/flags/cn.svg?raw";
import ruSvg from "../assets/flags/ru.svg?raw";

const uri = (svg: string) => "data:image/svg+xml," + encodeURIComponent(svg);

export const FLAG_IR = uri(irSvg);
export const FLAG_GB = uri(gbSvg);
export const FLAG_CN = uri(cnSvg);
export const FLAG_RU = uri(ruSvg);
