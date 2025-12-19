// Center label in line
var testOrder = JSON.parse('{"_id":"61f0341cde3cd228446bff1a","user":{"fname":"Omkar","lname":"Bahiwal","email":"ombahiwal@gmail.com","phone":"ombahiwal@gmail.com","address":"Flat no. 507 Wing A Raheja Residency ","zip":"400097","guest":true},"user_email":"ombahiwal@gmail.com","rname":"Asian Fusion","menu_id":"5f4908c3e25e870846903598","tablenum":0,"isComplete":false,"open":true,"status":"Preparing","gastro_id":"5f4298d1a1f2d03aedeb6cb3","cart":{"telegram_chat_id":"1497346029", "dishes":[{"dish_id":"61253dc3c0882e026aa6a952","name":"Yakisoba","optionSets":[{"option_dish_count":3,"option_price":0,"optionset":[]}],"dishCount":3,"basePrice":12.99,"optionPrice":0,"totalPrice":38.97,"discount":0}],"itemCount":3,"cartTotal":38.97,"taxlabel":"included","taxpercent":0,"tax":0,"delivery_fee":0,"discountpercent":0,"promo":0,"tip":0,"currency":"EUR","totalCost":38.97,"notes":"","promo_data":null,"tax_data":null,"pickup_date":null,"order_label":null,"tablenum":"0","pmethod":"Paypal Client"},"paymentInfo":"61f0341cde3cd228446bff19","createdAt":"2022-01-25T17:32:12.447Z","updatedAt":"2022-02-07T11:12:40.467Z"}')
var line_len = 22;
// Orders Bot 
const bot_token = "5168023483:AAFiqefp1jstw92THqTwF0FzlG1scViiTkA";
const textwrap = {
    fill:fill,
    wrap:fill
}

function center(t){
    //center the text
    
    return " ".repeat(Number.parseInt(line_len / 2 - t.length / 2)) + t.toString()
}

function order_type(cart, id) {
    var label, tnum;
    tnum = Number.parseInt(cart["tablenum"]);
    label = "Table #";
  
    if (tnum < 0) {
      if (tnum === -1) {
        label = "Pickup ";
      } else {
        if (tnum === -2) {
          label = "Delivery ";
        } else {
          if (tnum === -3) {
            label = cart["order_label"] + " ";
          }
        }
      }
  
      label += Number.parseInt(id.slice(18)).toString().slice(-2);
    } else {
      label += tnum.toString();
    }
  
    return label;
  }
  
    
function format_customisation(cust){
  try{
    return cust.split("_")[0]
  }catch(e){
    return cust
  }
    
}
    
function order_type(cart, id){
    // print(cart)
    tnum = parseInt(cart['tablenum'])
    label = "Table #"
    if(tnum < 0){

    
        if(tnum === -1){
            label = "Pickup ";
        }else if( tnum === -2){
            label = "Delivery ";
        }else if(tnum == -3){
            label = cart['order_label'] + " ";
        }
        // Add Order ID to the label label += str(int(id[18:], base=16))[-3:]
    }else{
        label += tnum.toString()
    }
    
    return "***"+label+"***"

}

function max_len(s, q = 1, l = line_len - 5, title = false) {
    var name, pieces;
  
    if (!(q <= 0)) {
      q = "x" + q.toString();
    } else {
      q = "";
    }
  
    pieces = textwrap.wrap(s, l - q.length);
    name = "";
    name = pieces[0] + " ".repeat(l - pieces[0].length - q.length) + q + "\n";
  
    for (var i = 1, _pj_a = pieces.length; i < _pj_a; i += 1) {
      name += pieces[i] + "\n";
    }
  
    return name;
  }
  function fill(str){
      return str.replace(/([^\n]{1,32})/g, '[$1]\n').toString()
  }
  

  function get_print_text2(data, order_id) {
    var item_data, order_str, print_text;
    print_text = "";
  
    // for (var order, _pj_c = 0, _pj_a = data["orders"], _pj_b = _pj_a.length; _pj_c < _pj_b; _pj_c += 1) {
      var order = data;
  
    //   if (!_pj.in_es6(order["_id"], printed_orders)) {
        // printed_orders.append(order["_id"]);
    //   } else {
       
    //   }
  
      item_data = [];
      order_str = "\n------\n";
      order_str += center("**tabme.**") + "\n";
      order_str += textwrap.fill(center(order["rname"]), line_len) + "\n";
      order_str += order_type(order["cart"], order["_id"]) + "\n";
  
      for (var item, _pj_f = 0, _pj_d = order["cart"]["dishes"], _pj_e = _pj_d.length; _pj_f < _pj_e; _pj_f += 1) {
        item = _pj_d[_pj_f];
  
        for (var optns, _pj_i = 0, _pj_g = item["optionSets"], _pj_h = _pj_g.length; _pj_i < _pj_h; _pj_i += 1) {
          optns = _pj_g[_pj_i];
        //   item_data.append([max_len(item["name"], optns["option_dish_count"], line_len)]);
        //   order_str +=  max_len(item["name"], optns["option_dish_count"], line_len);
          order_str +=  "\n---\n"+ item["name"] + " " + optns["option_dish_count"] ;
          for (var optn, _pj_l = 0, _pj_j = optns["optionset"], _pj_k = _pj_j.length; _pj_l < _pj_k; _pj_l += 1) {
            optn = _pj_j[_pj_l];
            // item_data.append([max_len("." + format_customisation(optn["title"]), 0, line_len - 2)]);
            // order_str +=  max_len("." + format_customisation(optn["title"]), 0, line_len - 2);
            order_str += "\n." + format_customisation(optn["title"]) ;
            for (var optn_val, _pj_o = 0, _pj_m = optn["values"], _pj_n = _pj_m.length; _pj_o < _pj_n; _pj_o += 1) {
              optn_val = _pj_m[_pj_o];
            //   item_data.append([max_len("+ " + optn_val["value"], 0, line_len - 3)]);
            order_str +=  "\n+ " + optn_val["value"];
            }
          }
        }
      }
      order_str +="\n ";
    //   order_str += "\n" + tabulate(item_data, {
    //     "headers": ["Item"]
    //   });
    if (order["cart"]["tip"] > 0) {
        // item_data.append(["Tip", Number.parseFloat(order["cart"]["tip"])]);
        order_str += "Tip" + " "+ Number.parseFloat(order["cart"]["tip"])
      }
  
      if (order["cart"]["delivery_fee"] > 0) {
        // item_data.append(["Delivery fee", Number.parseFloat(order["cart"]["delivery_fee"])]);
        order_str += "Delivery fee" + " " + Number.parseFloat(order["cart"]["delivery_fee"])
      }
  
      if (order["cart"]["promo"] > 0) {
        // item_data.append(["(Promo)", Number.parseFloat(order["cart"]["promo"])]);
        order_str += "(Promo) "+ " " + Number.parseFloat(order["cart"]["promo"]);
      }
  
    //   item_data.append(["Total", Number.parseFloat(order["cart"]["totalCost"])]);
    order_str += "\n\nTotal"+ " ***"+order["cart"]["currency"] + " " + Number.parseFloat(order["cart"]["totalCost"])+"***";

    //   order_str += "\n" + tabulate(item_data, {
    //     "headers": ["Item", order["cart"]["currency"]],
    //     "floatfmt": ".2f"
    //   });
    order_str += "\n" + textwrap.fill(order["cart"]["pmethod"], line_len);
    order_str += "\n" + textwrap.fill(order["user"]["fname"] + " " + order["user"]["lname"], 28);

    if (order_type(order["cart"]).includes('Delivery')) {
      order_str += textwrap.fill(order["user"]["address"], line_len) + "\n";
    }

    if (order["cart"]["pickup_date"]) {
      order_str += "\n" + textwrap.fill("Pickup-Time", line_len) + "\n";
      order_str += textwrap.fill(order["cart"]["pickup_date"], line_len) + "\n";
    }
    

    // order_str += "\nPID-" + order["paymentInfo"].slice(18);
    // order_str += "OID-" + order_id.slice(18);
    order_str += "\n" + "Placed: " + order["createdAt"];
    print_text += order_str + "\n------";
    // }
  
    return print_text;
  }
  const axios = require('axios')
  function send_message(order, chat_id, order_id){
    msgtxt = get_print_text2(order, order_id);
    var url = "https://api.telegram.org/bot"+bot_token+"/sendMessage";
    axios.post(url, {chat_id:parseInt(chat_id), text:msgtxt, parse_mode:"Markdown"});
    return msgtxt;
  }
  
//   console.log(line_len, send_message(testOrder, 1497346029))

  module.exports = {
      sendTGOrderNotification:send_message
  }