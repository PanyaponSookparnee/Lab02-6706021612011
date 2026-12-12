// กฎของระบบยืม-คืน (CP2–CP4)
// ไฟล์นี้ไม่ใช้ document หรือ DOM จึงเทสได้ด้วย npm test
//
// ทุกฟังก์ชัน:
// - รับ readonly Equipment[] และห้ามแก้ array หรือ object ที่รับเข้ามา
// - คืน array ชุดใหม่ (ใช้ filter, map, spread)
// - ทำผิดกฎให้ throw new Error("เหตุผลที่อ่านรู้เรื่อง")
//
// วิธีทำ: ลบบรรทัด return todo(...) ของฟังก์ชันนั้นทิ้ง แล้วเขียนโค้ดเอง
import type { Equipment } from "../types";

/** ยืมพร้อมกันได้ไม่เกินกี่ชิ้นต่อคน */
export const MAX_BORROW = 3;

// ใช้ภายในไฟล์นี้เท่านั้น จึงไม่ export
function countHeld(items: readonly Equipment[], userId: string): number {
  return items.filter((item) => item.borrowedBy === userId).length;
}

// ---------- CP2 ----------

/** คืนเฉพาะอุปกรณ์ที่ status เป็น "available" */
export function listAvailable(items: readonly Equipment[]): Equipment[] {
  return items.filter((item) => item.status === "available");
}

/**
 * ยืมได้เมื่อครบทั้งสามข้อ:
 * 1. มีอุปกรณ์ id นี้อยู่ (ใช้ find แล้วเช็ค undefined)
 * 2. อุปกรณ์ชิ้นนั้นว่าง
 * 3. userId ถือไว้ไม่ถึง MAX_BORROW ชิ้น (ใช้ countHeld)
 * ไม่ผ่านข้อไหนให้ return false (ไม่ต้อง throw)
 */
export function canBorrow(items: readonly Equipment[], id: number, userId: string): boolean {
  const item = items.find((entry) => entry.id === id);
  if(item == undefined){
    return false;
  }
  if(item.status !== "available"){
    return false;
  }
  return countHeld(items,userId) < MAX_BORROW;
}

// ---------- CP3 ----------

/**
 * คืน array ใหม่ที่ชิ้น id นี้เป็น "borrowed" และ borrowedBy = userId
 * ถ้า canBorrow เป็น false ให้ throw
 */
export function borrowItem(items: readonly Equipment[], id: number, userId: string): Equipment[] {
  if(!canBorrow(items,id,userId)){ //เช็คว่ามี ของ ไอดี และเจ้าของหรือไม่
    throw new Error("ไม่สามารถยืมอุปกรณ์รายการนี้ได้")//ถ้ามีให้บอกว่า "ไม่สามารถยืมอุปกรณ์รายการนี้ได้"
  }
  return items.map((item) : Equipment => { //ใช้ .map เพื่อเข้าถึงรายการอุปกรณ์ โดยแทนเป็น item
    if(item.id === id) { //ชี้ว่า item นี้ตรงกับ id บน parameter หรือไม่
      return {...item,status: "borrowed",borrowedBy : userId} //ถ้าตรงให้อุปกรณ์ เปลี่ยนสถานะเป็น borrowed และยืมโดยใคร
    }
    return item;//คืน object เดิมกลับไป
  })
}

/**
 * คืน array ใหม่ที่ชิ้น id นี้กลับเป็น "available" และไม่มี borrowedBy
 * ถ้าไม่มี id นี้ หรือชิ้นนั้นไม่ได้ถูกยืมอยู่ ให้ throw
 */
export function returnItem(items: readonly Equipment[], id: number): Equipment[] {
  const target = items.find((item) => item.id === id); //หาอุปกรณ์ที่ id ตรงกันแล้วเก็บไว้ใน target
  if(target === undefined){ //ถ้าหา id ไม่เจอ throw Error ว่า "ไม่พบอุปกรณ์ที่ต้องการยืม"
    throw new Error("ไม่พบอุปกรณ์ที่ต้องการยืม");
  }
  if(target.status !== "borrowed"){ //ถ้าถูกยืมแล้ว throw Error ว่า อุปกรณ์ชิ้นนี้ไม่ได้ถูกยืมอยู่
    throw new Error("อุปกรณ์ชิ้นนี้ไม่ได้ถูกยืมอยู่");
  }
  return items.map((item) : Equipment => {//เมื่อหา id เจอ ใช้ .map เข้าถึงอุปกรณ์ทั้งหมดแล้วแทนตัวเองเป็น item
    if(item.id === id){
      return {id : item.id,name:item.name,status:"available"}; //สร้าง object ใหม่ที่มี id name และ status ที่เป็น avaliable
    }
    return item //คืน object เดิม
  })
}

// ---------- CP4 ----------

/**
 * คืน array ใหม่ที่มีอุปกรณ์ชิ้นใหม่ต่อท้าย status เป็น "available"
 * - ตัดช่องว่างหน้าหลังชื่อ (trim) ถ้าเหลือชื่อว่างให้ throw
 * - id = id ที่มากที่สุดในรายการ + 1 (รายการว่างได้ id 1)
 *   ระวัง: items.length + 1 ได้ id ซ้ำ หลังลบรายการกลางออก
 */
export function addItem(items: readonly Equipment[], name: string): Equipment[] {
  const equipName = name.trim(); //ตัดช่องว่างด้านหน้าด้านหลังออก
  if(equipName === "") { //ตรวจว่ายังเหลือช่องว่างมั้ย
    throw new Error("กรุณากรอกชื่ออุปกรณ์")
  }
  const nextId = items.length === 0 ? 1 : Math.max(...items.map((item) => item.id)) + 1 ; //เมื่อไม่มี items เลยให้ id เป็น 1 แต่ถ้ามีอยู่แล้วให้เอาเลข id ตัวสุดท้ายมา +1
  const newItem : Equipment = { //ตั้งค่า newitem จาก id ใหม่ ชื่อใหม่ โดยเปลี่ยนจาก 
    id : nextId, //id -> nextId 
    name : equipName, //, name -> equipName 
    status : "available", //และสถานะ available
  };
  return [...items,newItem]; // สร้าง array ชุดใหม่ กระจาดชุดเดิมใน items  แล้วนำไปต่อท้ายด้วย newItems
}

/** คืน array ใหม่ที่ไม่มีอุปกรณ์ id นี้ */
export function removeItem(items: readonly Equipment[], id: number): Equipment[] {
  return items.filter((item) => item.id !== id);
}

// ตัวช่วยของ Starter Kit: ฟังก์ชันที่ยังไม่ได้เขียนจะ throw ข้อความนี้ให้เห็นในผลเทส
// เขียนครบทุกฟังก์ชันแล้ว typecheck จะเตือนว่า 'todo' ไม่ได้ใช้ ให้ลบฟังก์ชันนี้ทิ้ง
function todo(task: string, ..._unused: unknown[]): never {
  throw new Error(`ยังไม่ได้เขียน ${task}`);
}
