export const increment = () =>{
    return{
        type: 'INCREMENT'
    }
}

export const decrement = () =>{
    return{
        type: 'DECREMENT'
    }
}

export const updateCart= (cart={})=>{
    return{
        type: 'UPDATE',
        payload: cart
    }
}

export const setRestaurant= (restaurant)=>{
    return{
        type: 'SET_RESTAURANT',
        payload: restaurant
    }
}

export const setMenu= (menu)=>{
    return{
        type: 'SET_MENU',
        payload: menu
    }
}
export const setOrder= (order)=>{
    return{
        type: 'UPDATE_ORDER',
        payload: order
    }
}

export const setTableNumber = (tablenum)=>{
    return{
        type:'SET_TABLENUM',
        payload: tablenum
    }
}

export const setUserSession= (user={})=>{
    return{
        type: 'SET_USER',
        payload: user
    }
}

export const getUserSession= ()=>{
    return{
        type: 'GET'
    }
}

export const setUserConfig= (config={})=>{
    return{
        type: 'SET_CONFIG',
        payload: config
    }
}

export const getUserConfig= ()=>{
    return{
        type: 'GET'
    }
}