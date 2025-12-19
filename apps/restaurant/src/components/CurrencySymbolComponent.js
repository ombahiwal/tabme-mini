import React, {useState, useEffect} from 'react';
// import {useDispatch, useStore} from 'react-redux';
import { useDispatch, useSelector } from "react-redux";
import Cookies from 'universal-cookie';

const cookies = new Cookies();
const CurrencySymbol = (props)=> {
    
    
        // super(props);
        // this.state = ;

    const [status, setState] = useState({symbol: "X<X"});
        // this.symbolChooser();
    var restaurant = useSelector(state=>state.restaurant);

    if(restaurant._id === 'test'){
        if(cookies.get('gastro')){
            var restaurant  = cookies.get('gastro');
        }
    }

    useEffect(()=>{        
        // console.log(restaurant);
        if(props.currency){
            symbolCode(props.currency);
        }else{
            symbolChooser(restaurant.country);
        }
    }, []);

    function symbolCode(code){
            // Symbol Logic Here.
            // country Location, etc
            switch(code){
                case "EUR":
                setState({symbol: '€'});
                break;
    
                case "INR":
                setState({symbol: '₹'});
                break;
    
                case "GBP":
                setState({symbol: '£'});
                break;

                case "JPY":
                setState({symbol: '¥'});
                break;

                case "USD":
                setState({symbol: '$'});
                break;

                default:
                setState({symbol: '$'});            
            }
        // setState({symbol: currentSymbol});
        // console.log(status.symbol);
        return status.symbol;
    }


    function symbolChooser(country){
        // var currentSymbol = "₹";
            // Symbol Logic Here.
            // ₹
            // country Location, etc
        switch(country){
            case "Germany":
            setState({symbol: '€'});
            break;

            case "India":
            setState({symbol: '₹'});
            break;

            case "United Kingdom":
            setState({symbol: '£'});
            break;

            case "Japan":
            setState({symbol: '¥'});
            break;

            default:
            setState({symbol: '€'});            
        }

        // setState({symbol: currentSymbol});
        // console.log(status.symbol);
        return status.symbol;
    }
    
        return(<span>{status.symbol}</span>)
}

export default CurrencySymbol;