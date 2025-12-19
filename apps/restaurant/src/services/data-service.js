import axios from "axios";
import Cookies from 'universal-cookie';
const cookies = new Cookies();
// const API_URL = "http://localhost:8004/api/";
// const API_URL = "http://18.192.205.38:8004/api/";
const ENV = require('./env-vars');
// const API_URL = "https://data-service.tabme.info/api/";
const API_URL = ENV.API_URL+"/api/v1/ds/";



class DataService {

    addMenu(menu){
        // Send Menu Json to backend service,
        // Add Menu to DB
        return axios.post(API_URL + "addmenu", {menu:menu, token:cookies.get('token')});
    }
    getMenuOne(owner_id){
        return axios.post(API_URL +'getmenu', owner_id);
    }
    updateMenu(menu_request){
      return axios.post(API_URL + 'menu/update', menu_request);
    }
  login(username, password) {
    return axios
      .post(API_URL + "logingastro", { gastro:{
        email:username,
        password:password
      }})
      .then(response => {
        if (response.data.token) {
          cookies.set('gastro', response.data, { path: '/' });
          cookies.set('token', response.data.token, {path: '/'});
        }
        return response;
      });
  }

  logout() {
    cookies.remove('user');
    cookies.remove('token');
    return true
  }
  
  register(usercred){
    return axios.post(API_URL + "rgastro", usercred);
  }

  getCurrentUser() {
    return JSON.parse(localStorage.getItem('user'));;
  }

  // File Upload

  async uploadFiletoS3Post(file_form, type, payload=false){
    // console.log(extras);
    if(type=== 'banner'){
        return axios.post(API_URL + 'upload/banner', file_form, { headers:{'restaurant':cookies.get('gastro')._id, 'type':type}});
    }else if(type==='logo'){
      return axios.post(API_URL + 'upload/logo', file_form, { headers:{'restaurant':cookies.get('gastro')._id, 'type':type}});
    }else if(type==='item_image'){
      return axios.post(API_URL + 'upload/item_image', file_form, { headers:{'restaurant':cookies.get('gastro')._id, 'type':type, 'menu_id':payload.menu_id, 'item_id':payload.item_id}});
    }

  
  }

  // Orders

  async updateOrderStatus(order_status_params){
    return await axios.post(API_URL+'order/update', order_status_params);
  }

  async fetchOpenOrders(order_request){
    return axios.post(API_URL+'order/fetch/open', order_request);
  }

  // Receipt Get or Create Receipt
  
  async createReceipt(receipt_request){
    return await axios.post(API_URL + 'order/create/receipt', {headers:{token:cookies.get('token')}});
  }

// Get all QR Codes

  async getAllQRs(qr_request){
    return axios.post(API_URL +'allqr', qr_request);

  }

  // Menus

  async getMenus(menu_request){
    return axios.post(API_URL + 'menu/fetch', menu_request);
  }


  async createQR(qr_request){
    return axios.post(API_URL + 'addqr', qr_request);
  }

  async updateQRCode(qr_request){
    return axios.post(API_URL + 'updateqr', qr_request);
  }
  async checkToken(){
    try{
   var email=(cookies.get('gastro')).email;
    var token_data = {email:email};
    return await axios.post(API_URL + "checktoken", token_data, {headers:{authorization:cookies.get('token')}});
    }catch(e){
      // console.log(e);
      return e;
    }
  }

  async getCoronaList(request_data){
    return axios.post(API_URL + 'coronalist/get', request_data);
  }
       
}

export default new DataService();