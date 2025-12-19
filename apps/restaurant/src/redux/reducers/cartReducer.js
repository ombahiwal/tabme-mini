const cartReducer = (cart={
    dishes:[],
    itemCount:0,
    cartTotal:0,
    taxlabel:"GST",
    taxpercent:20,
    tax:0,
    discountpercent:20,
    promo:0,
    tip:0,
    totalCost:0
}, action) => {
        
        switch(action.type){
            case 'UPDATE':
                return action.payload;

            default:
                return cart;
        }
}

export default cartReducer;