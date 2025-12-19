    function long_to_short_id(id){
        return String(id).slice(18, 24).toUpperCase()
   }
   function format_name_uscore(name){
       return name.split('_')[0];
   }
   const txt_optionsone = (option, id, flag=true)=>{
    // var strarr = []
    console.log(option)
    var str = "";
    //   if(option.values.length === 0 && flag){
    //     return ""
    //   }
    var option_value_count = 0;
    var opt_seperator = ",";
    var arr = new Array();
    var subarticleobject = new Object({});
    subarticleobject['ArticleNo'] = id;
    subarticleobject['Count'] = 1
    var subprice = 0;
        option.map(opt=>{
            if(opt.values.length >0){
                // str = str + '<b>'+format_name_uscore(opt.title)+ " </b>: " ; 
                option_value_count = opt.values.length;
                str += " ";
                    opt.values.map((val, idx)=>{
                    if(option_value_count === idx + 1){
        opt_seperator = " ";
    }else{
        opt_seperator = ", ";
    }
    str+=val.value+opt_seperator;
    subprice +=val.addPrice;
    // arr.push({ArticleNo:id, Count:1, Price:val.addPrice, ArticleName:val.value})
    });
}
str +="; ";
})
subarticleobject['ArticleName'] = str;
return [subarticleobject];
}

   const txt_options = (option, id, flag=true)=>{
        // var strarr = []
        console.log(option)
        var str = "";
        //   if(option.values.length === 0 && flag){
        //     return ""
        //   }
        var option_value_count = 0;
        var opt_seperator = ",";
        var arr = new Array();
    
            option.map(opt=>{
                if(opt.values.length >0){
                    // str = str + '<b>'+format_name_uscore(opt.title)+ " </b>: " ; 
                    option_value_count = opt.values.length;
                    str += " ";
                        opt.values.map((val, idx)=>{
                        if(option_value_count === idx + 1){
            opt_seperator = " ";
        }else{
            opt_seperator = ", ";
        }
        str+=val.value+opt_seperator;
        arr.push({ArticleNo:id, Count:1, Price:val.addPrice, ArticleName:val.value})
        });
    }
    str +="; ";
    })
    return arr;
    }
function TabmeToWinOrder(order){
        var WinOrder = {
        OrderList:{
        Order:{
        AddInfo:{
            // DiscountValue: "2",
            // // Comment: "OnlineShop-Bestellung vom 12.10.2013 13:22:00 (IP- Adresse: 127.0.0.1)",
            // DeliverLumpSum: "5",
            // // CurrencyStr: "\u00e2\u201a\u00ac",
            PaymentType: "Barzahlung"
        },
        ArticleList:{
            Article:[]
        },
        StoreData:{},
        ServerData:{},
        Customer:{
            DeliveryAddress:{
                PhoneNo:"--",
            },
        },
        },
        CreateDateTime:""
        }
}

WinOrder.OrderList.CreateDateTime = order.createdAt;
WinOrder.OrderList.Order.ServerData.Agent = "Tabme WinOrder Agent";
WinOrder.OrderList.Order.ServerData.CreateDateTime = order.createdAt;
// Customer Info

WinOrder.OrderList.Order.Customer.FirstName = order.user.fname;
WinOrder.OrderList.Order.Customer.LastName = order.user.lname;
// WinOrder.OrderList.Order.Customer.Zip = order.user.zip;
// WinOrder.OrderList.Order.Customer.Street = order.user.address;
WinOrder.OrderList.Order.Customer.Email = order.user_email;

// WinOrder.OrderList.Order.Customer.CustomerNo = parseInt(Math.random() * (1000 - 10) + 10, 10);
WinOrder.OrderList.Order.Customer.CustomerNo = order.user_email;
if(order.cart.pmethod === 'Paypal Client'){
    WinOrder.OrderList.Order.Customer.PayPalEmail = order.user.user_email;
}


WinOrder.OrderList.Order.AddInfo.PaymentType = "Barzahlung";
WinOrder.OrderList.Order.AddInfo.Comment = order.cart.notes;
// WinOrder.OrderList.Order.AddInfo.CurrencyStr = "\u00e2\u201a\u00ac"; //EURO Symbol

WinOrder.OrderList.Order.AddInfo.Tip = order.cart.tip;
WinOrder.OrderList.Order.AddInfo.TransactionID = long_to_short_id(order.paymentInfo);
WinOrder.OrderList.Order.AddInfo.DeliverLumpSum = order.cart.delivery_fee;

// Promotion / Discount
if(order.cart.promo_data){
    WinOrder.OrderList.Order.AddInfo.DiscountName = order.cart.promo_data.promo;
    WinOrder.OrderList.Order.AddInfo.DiscountPercent = order.cart.promo_data.discountpercent;
   WinOrder.OrderList.Order.AddInfo.DiscountValue = order.cart.promo;
}

// DateTimeOrder
// WinOrder.OrderList.Order.AddInfo.DateTimeOrder = order.
// Order ID
WinOrder.OrderList.Order.OrderID = long_to_short_id(order._id);
// var dtype = "";
switch(parseInt(order.tablenum)){
    case -1:
        // WinOrder.OrderList.Order.AddInfo.DeliverType = 'Abholung'; //Depending on Table No.
        WinOrder.OrderList.Order.AddInfo.DeliverType = "Abholung- " + String(parseInt(String(order._id).slice(18, 24), 16)).slice(5,8);
        // dtype = "Abholung- " + String(parseInt(String(order._id).slice(18, 24), 16)).slice(5,8);
        // Pickup time here
        // WinOrder.OrderList.Order.AddInfo.DateTimeOrder = 
    //   order.tablenum = 'Pickup';
    break;
    case -2:
    //   order.tablenum = 'Delivery';
        // WinOrder.OrderList.Order.AddInfo.DeliverType = 'Lieferung';
        WinOrder.OrderList.Order.AddInfo.DeliverType = "Lieferung- " + String(parseInt(String(order._id).slice(18, 24), 16)).slice(5,8);
        WinOrder.OrderList.Order.Customer.DeliveryAddress.FirstName = order.user.fname;
        WinOrder.OrderList.Order.Customer.DeliveryAddress.LastName = order.user.lname;
        WinOrder.OrderList.Order.Customer.DeliveryAddress.Zip = order.user.zip;
        WinOrder.OrderList.Order.Customer.DeliveryAddress.Street = order.user.address;
        WinOrder.OrderList.Order.Customer.DeliveryAddress.Email = order.user_email;
        WinOrder.OrderList.Order.Customer.DeliveryAddress.PhoneNo = order.user.phone;

    break;
    case -4:
    WinOrder.OrderList.Order.AddInfo.DeliverType = order.cart.order_label +"- " + String(parseInt(String(order._id).slice(18, 24), 16)).slice(5,8);
    // order.tablenum = ;
    break;
    default:
    WinOrder.OrderList.Order.AddInfo.DeliverType = 'Table- '+order.tablenum;

}
    WinOrder.OrderList.Order.AddInfo.DeliverType = 'Abholung';
    WinOrder.OrderList.Order.AddInfo.PaymentType = "Barzahlung";


    // Pickup / Delivery Time
    // if(){
    // WinOrder.OrderList.Order.AddInfo.DateTimeOrder = pickup_date
    // }
    var dtype = "Abholung- " + String(parseInt(String(order._id).slice(18, 24), 16)).slice(5,8);
    WinOrder.OrderList.Order.StoreData.StoreID = long_to_short_id(order.gastro_id);
    WinOrder.OrderList.Order.StoreData.StoreName = order.rname;
    WinOrder.OrderList.Order.AddInfo.Comment = " ";
    WinOrder.OrderList.Order.AddInfo.Comment += order.cart.pickup_date ? (new Date(order.cart.pickup_date.toString())).toString() : ".";
    WinOrder.OrderList.Order.AddInfo.Comment = " | " + dtype+" |  " + order.user.fname+ " " + order.user.lname+ " "+order.user_email+" | "+order.cart.pmethod+ " | Notes: "+ order.cart.notes; 
    // WinOrder.OrderList.Order.Customer
    
        // if(order.cart.pickup_date){
         
        // }
                //+ order.cart.pickup_date ? (new Date(order.cart.pickup_date.toString())).toString() : "."; 
    var count_dishes = 0
    order.cart.dishes.map((dish)=>{
        dish.optionSets.map((optionset)=>{
            dish_price = 0;
            // var dish_price = (optionset.option_dish_count * (dish.basePrice + optionset.option_price)).toFixed(2);
            //Winorder does the multiplication of dish count.
            var dish_price = (dish.basePrice + optionset.option_price).toFixed(2);
            count_dishes +=1;
                var SubArtls = new Object({SubArticle:txt_optionsone(optionset.optionset, long_to_short_id(dish.dish_id))});

            WinOrder.OrderList.Order.ArticleList.Article.push({
                Price: dish_price,
                ArticleName: dish.name,
                Count: optionset.option_dish_count,
                ArticleNo:long_to_short_id(dish.dish_id),
                SubArticleList:SubArtls
            });
        });
    });
    return WinOrder
}

module.exports ={
    TabmeToWinOrder:TabmeToWinOrder
}
