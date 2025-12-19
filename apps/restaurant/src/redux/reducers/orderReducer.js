const orderReducer = (order=[], action) => {
        
        switch(action.type){
            case 'UPDATE_ORDER':
                return action.payload;
            default:
                return order;
        }
}

export default orderReducer;