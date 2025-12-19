import axios from "axios";
import Cookies from 'universal-cookie';
const cookies = new Cookies();
// const API_URL = "http://localhost:8002/api/";
const ENV = require('./env-vars');
// const API_URL = "https://user-service.tabme.info/api/";
const API_URL = ENV.API_URL+"/api/v1/us/";
class AuthService {
  login(username, password) {
    return axios
      .post(API_URL + "logingastro", { gastro:{
        email:username,
        password:password
      }})
      .then(response => {
        if(response.data.token) {
          cookies.set('gastro', response.data, { path: '/' });

          cookies.set('token', response.data.token, {path: '/'});
        }
        return response;
      });
  }

  logout() {
    cookies.remove('user');
    cookies.remove('token');
  }
  
  register(usercred){
    return axios.post(API_URL + "rgastro", usercred);
  }

  getCurrentUser() {
    return JSON.parse(localStorage.getItem('user'));;
  }

  async updateGastro(gastro){
    return await axios.post(API_URL + "gastro/update", gastro);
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
  async updateQRAlias(alias_request){
    return axios.post(API_URL + 'gastro/update/qr/alias', alias_request);
  }

  async sendVCode(request_data){
    return axios.post(API_URL + 'vcode/send', request_data);
  }

  async checkVCode(request_data){
    return axios.post(API_URL + 'vcode/check', request_data);
  }
      
       
}

export default new AuthService();