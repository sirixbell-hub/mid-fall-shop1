// =======================================
// CHECKOUT SYSTEM (PromptPay QR)
// =======================================

// -------------------------------
// LOGIN
// -------------------------------
function checkLogin(){
  if(localStorage.getItem('isLoggedIn') !== 'true'){
    alert('กรุณาล็อกอินก่อน');
    window.location.href = 'login.html';
    return false;
  }
  return true;
}

// -------------------------------
// CART / DELIVERY
// -------------------------------
function getCart(){
  return JSON.parse(localStorage.getItem('cart')) || [];
}

function getDelivery(){
  return JSON.parse(localStorage.getItem('deliveryInfo'));
}

// -------------------------------
// TOTAL PRICE
// -------------------------------
function getTotalPrice(){
  const cart = getCart();
  let total = cart.reduce((sum, item) => sum + Number(item.price), 0);

  const discountUsed = localStorage.getItem('discountUsed') === 'true';

  // ลด 20% เมื่อครบ 100 บาท และยังไม่เคยใช้สิทธิ์
  if(total >= 100 && !discountUsed){
    total = total * 0.8; // ลด 20%
  }

  return Math.round(total);
}

// -------------------------------
// CHECKOUT
// -------------------------------
function checkout(paymentMethod){
  if(!checkLogin()) return;

  const cart = getCart();
  if(cart.length === 0){
    alert("ไม่มีสินค้าในตะกร้า");
    return;
  }

  const delivery = getDelivery();
  if(!delivery){
    alert("กรุณาบันทึกที่อยู่จัดส่งก่อน");
    return;
  }

  const history = JSON.parse(localStorage.getItem('purchaseHistory')) || [];

  cart.forEach(item => {
    history.push({
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
      payment: paymentMethod,
      date: new Date().toLocaleString()
    });
  });

  localStorage.setItem('purchaseHistory', JSON.stringify(history));
  localStorage.setItem('cart', JSON.stringify([]));

  // ✅ 👉 วางตรงนี้
  const originalTotal = cart.reduce((sum, item) => sum + Number(item.price), 0);
  if(originalTotal >= 100){
    localStorage.setItem('discountUsed', 'true');
  }

  if(paymentMethod === "bank"){
    alert("💳 ชำระเงินเรียบร้อย");
  } else {
    alert("🚚 สั่งซื้อเรียบร้อย (เก็บเงินปลายทาง)");
  }

  window.location.href = "history.html";
}


// -------------------------------
// PAYMENT METHODS
// -------------------------------
function payBank(){
  if(!checkLogin()) return;
  if(getCart().length === 0){
    alert("ไม่มีสินค้าในตะกร้า");
    return;
  }
  if(!getDelivery()){
    alert("กรุณาบันทึกที่อยู่จัดส่งก่อน");
    return;
  }

  const cart = getCart();
  const originalTotal = cart.reduce((sum, item) => sum + Number(item.price), 0);
  const discountUsed = localStorage.getItem('discountUsed') === 'true';

  let finalTotal = originalTotal;
  let discountText = "";

  if(originalTotal >= 100 && !discountUsed){
    finalTotal = Math.round(originalTotal * 0.8);
    discountText = "🎉 ใช้ส่วนลด 20% แล้ว\n";
  }

  document.getElementById("total-price").innerText =
    discountText +
    "💰 ยอดชำระ: " + finalTotal.toLocaleString() + " บาท";

  const promptpayId = "0945372173";
  const qrData = generatePromptPayQR(promptpayId, finalTotal);

  QRCode.toCanvas(
    document.getElementById("qr-canvas"),
    qrData,
    { width: 260 }
  );

  document.getElementById("bank-qr").style.display = "block";
}


function confirmBankPayment(){
  checkout("bank");
}

function payCOD(){
  checkout("cod");
}

// -------------------------------
// DELIVERY INFO
// -------------------------------
function saveDelivery(){
  const name = document.getElementById('name').value.trim();
  const address = document.getElementById('address').value.trim();
  const phone = document.getElementById('phone').value.trim();

  if(!name || !address || !phone){
    alert('กรุณากรอกข้อมูลให้ครบทุกช่อง');
    return;
  }

  const phonePattern = /^0\d{8,9}$/;
  if(!phonePattern.test(phone)){
    alert('กรุณากรอกเบอร์โทรให้ถูกต้อง เช่น 0812345678');
    return;
  }

  localStorage.setItem(
    'deliveryInfo',
    JSON.stringify({ name, address, phone })
  );

  alert('📦 บันทึกที่อยู่จัดส่งเรียบร้อยแล้ว');
}

// -------------------------------
// PROMPTPAY QR
// -------------------------------
function generatePromptPayQR(promptpayId, amount){
  if(promptpayId.length === 10){
    promptpayId = "0066" + promptpayId.substring(1);
  }

  const payload =
    "000201010212" +
    "29370016A000000677010111011300" + promptpayId +
    "5802TH" +
    "5303764" +
    "54" + amount.toFixed(2).length.toString().padStart(2, '0') + amount.toFixed(2) +
    "6304";

  return payload + crc16(payload);
}

function crc16(str){
  let crc = 0xFFFF;
  for(let i = 0; i < str.length; i++){
    crc ^= str.charCodeAt(i) << 8;
    for(let j = 0; j < 8; j++){
      crc = crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1;
    }
  }
  return (crc & 0xFFFF).toString(16).toUpperCase().padStart(4, '0');
}

// -------------------------------
// NAVIGATION
// -------------------------------
function goHome(){
  window.location.href = "index.html";
}

function goToCart(){
  window.location.href = "cart.html";
}
