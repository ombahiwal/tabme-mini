const menuReducer = (menu = {
    owner_id:"",
    name:"",
    categories:[],
    subcategories:[],
    dishes:[],
    customisations:[],
    allChoices:[]

}, action)=> {
    switch(action.type){
        case 'SET_MENU':
            return action.payload
        default:
            return menu
    }
}
export default menuReducer