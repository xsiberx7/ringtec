// Product applicability guard: RINGTEX supports Rieter RING machines only.
import { requiredText } from "./validators.js";
export function validateRieterRingContext(context) {
 if(!context||typeof context!=="object"||Array.isArray(context)) throw Error("Rieter RING makine bağlamı gereklidir.");
 const manufacturer=requiredText(context.manufacturer,"Üretici");
 const machineFamily=requiredText(context.machineFamily,"Makine ailesi");
 const model=requiredText(context.model,"Makine modeli");
 if(manufacturer.toLowerCase()!=="rieter") throw Error("RINGTEX yalnızca Rieter makinelerini destekler.");
 if(machineFamily.toUpperCase()!=="RING") throw Error("RINGTEX yalnızca Rieter RING ring iplik makinelerini destekler.");
 return Object.freeze({...context,manufacturer:"Rieter",machineFamily:"RING",model});
}
