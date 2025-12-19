// var order1 ={"_id":"614716a009c21835fefbac77","user":{"fname":"Omkar","lname":"Bahiwal","email":"bahiwal@aol.com","phone":"bahiwal@aol.com","address":"1, 63 Aditya Nagar ","zip":"431009","guest":true},"user_email":"bahiwal@aol.com","rname":"Asian Fusion","menu_id":"5f4908c3e25e870846903598","tablenum":-2,"isComplete":false,"open":true,"status":"Preparing","gastro_id":"5f4298d1a1f2d03aedeb6cb3","cart":{"dishes":[{"dish_id":"61253b95c0882e026aa6a7c1","name":"Ramen","optionSets":[{"option_dish_count":2,"option_price":0,"optionset":[]}],"dishCount":2,"basePrice":18.5,"optionPrice":0,"totalPrice":37,"discount":0},{"dish_id":"61253dc3c0882e026aa6a953","name":"Udon Noodle Soup","optionSets":[{"option_dish_count":1,"option_price":0,"optionset":[]}],"dishCount":1,"basePrice":12.99,"optionPrice":0,"totalPrice":12.99,"discount":0},{"dish_id":"5f4908c3e25e8708469035b4","name":"French Fries","optionSets":[{"option_dish_count":1,"option_price":0.5,"optionset":[{"title":"Seasoning","_id":"6120e53ec0882e026aa6a3e7","required":false,"type":"multiple","values":[{"_id":"6120e53ec0882e026aa6a3e9","addPrice":0.5,"value":"Oregano"}]}]},{"option_dish_count":2,"option_price":1,"optionset":[{"title":"Seasoning","_id":"6120e53ec0882e026aa6a3e7","required":false,"type":"multiple","values":[{"_id":"6120e53ec0882e026aa6a3e8","addPrice":0.5,"value":"Peri Peri"},{"_id":"6120e53ec0882e026aa6a3e9","addPrice":0.5,"value":"Oregano"}]}]}],"dishCount":3,"basePrice":3.11,"optionPrice":2.5,"totalPrice":11.83,"discount":0},{"dish_id":"60ddaa04d639731a00fa77e5","name":"Daal Batti","optionSets":[{"option_dish_count":1,"option_price":15,"optionset":[{"title":"Test Cust","_id":"60e8122102b3d9611e574e82","required":false,"type":"multiple","values":[{"_id":"60e8122102b3d9611e574e83","addPrice":1,"value":"one"},{"_id":"60e8122102b3d9611e574e84","addPrice":2,"value":"two"}]},{"title":"Cust2","_id":"60e8122102b3d9611e574e85","required":true,"type":"single","values":[{"_id":"60e8122102b3d9611e574e86","addPrice":12,"value":"Test"}]}]}],"dishCount":1,"basePrice":12,"optionPrice":15,"totalPrice":27,"discount":0}],"itemCount":7,"cartTotal":88.82,"taxlabel":"included","taxpercent":0,"tax":0,"delivery_fee":0,"discountpercent":20,"promo":17.764,"tip":8.882,"currency":"EUR","totalCost":79.94,"notes":"This is a test order for WinOrder Integration - Email","promo_data":{"promo":"TABMEIT","discountpercent":20,"discount":0,"payment_types":[],"options":[],"active":true,"deleted":false,"_id":"6064747ddb66631e61eeb9fb","gastro_id":"5f4298d1a1f2d03aedeb6cb3","createdAt":"2021-03-31T13:09:17.776Z","updatedAt":"2021-04-07T12:31:14.376Z","__v":0},"tax_data":null,"pickup_date":null,"order_label":null,"tablenum":-1,"pmethod":"Paypal Client"},"paymentInfo":"6147169f09c21835fefbac76","createdAt":{"$date":"2021-09-19T10:53:20.266Z"},"updatedAt":{"$date":"2021-09-19T10:54:21.560Z"},"__v":0}
function long_to_short_id(id){
 return String(id).slice(18, 24).toUpperCase()
}
function format_name_uscore(name){
    return name.split('_')[0];
}

const txt_options = (option, flag=true)=>{
    // var strarr = []
    console.log(option)
    var str = "";
    var option_value_count = 0;
    var opt_seperator = ",";
        option.map(opt=>{
            if(opt.values.length >0){
                // str = str + '<b>'+format_name_uscore(opt.title)+ " </b>: " ; 
                option_value_count = opt.values.length;

                str += format_name_uscore(opt.title)+"- ";
                    opt.values.map((val, idx)=>{
                        if(option_value_count === idx + 1){
                            opt_seperator = " ";
                        }else{
                            opt_seperator = ", ";
                        }
                    str+=val.value+opt_seperator;
                    });
            }
            str +="; ";
        })
    return str;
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
    WinOrder.OrderList.Order.Customer.CustomerNo = order.user_email;
    if(order.cart.pmethod === 'Paypal Client'){
        WinOrder.OrderList.Order.Customer.PayPalEmail = order.user.user_email;
    }



    
    WinOrder.OrderList.Order.AddInfo.PaymentType = "Online bezahlt";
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

    // Order ID
    WinOrder.OrderList.Order.OrderID = long_to_short_id(order._id);

    switch(parseInt(order.tablenum)){
        case -1:
            // WinOrder.OrderList.Order.AddInfo.DeliverType = 'Abholung'; //Depending on Table No.
            WinOrder.OrderList.Order.AddInfo.DeliverType = "Abholung- " + String(parseInt(String(order._id).slice(18, 24), 16)).slice(5,8);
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

    // Pickup / Delivery Time
    // if(){
    // WinOrder.OrderList.Order.AddInfo.DateTimeOrder = pickup_date
    // }

    WinOrder.OrderList.Order.StoreData.StoreID = long_to_short_id(order.gastro_id);
    WinOrder.OrderList.Order.StoreData.StoreName = order.rname;
    
    var count_dishes = 0
    order.cart.dishes.map((dish)=>{
        dish.optionSets.map((optionset)=>{
            dish_price = 0;
            // var dish_price = (optionset.option_dish_count * (dish.basePrice + optionset.option_price)).toFixed(2);
            // Winorder does the multiplication of dish count.
            var dish_price = (dish.basePrice + optionset.option_price).toFixed(2);
            count_dishes +=1;
            WinOrder.OrderList.Order.ArticleList.Article.push({
                Price: dish_price,
                ArticleName: dish.name,
                Count: optionset.option_dish_count,
                ArticleNo:long_to_short_id(dish.dish_id),
                Comment: txt_options(optionset.optionset),
            });
        });
    });
    return WinOrder
}

module.exports ={
    TabmeToWinOrder:TabmeToWinOrder
}
// console.log(JSON.stringify(TabmeToWinOrder(order1), null, 2))