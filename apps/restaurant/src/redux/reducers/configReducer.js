const configReducer = (config={
    auto_print:false,
    auto_toggle:false
}, action) => {
        
        switch(action.type){
            case 'GET':
                return action.payload;
            case 'SET_CONFIG':
            return action.payload;
            default:
                return config;
        }
}

export default configReducer;