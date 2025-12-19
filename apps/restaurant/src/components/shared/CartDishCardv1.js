import React, { useState } from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import CurrencySymbol from '../CurrencySymbolComponent';
// import { ImPlus } from "react-icons/im";
// import {Button, ButtonGroup} from 'reactstrap';

/**
 * Card is a component that renders a card with a title and image
 * @param  {props} props
 */

function format_name_uscore(name){
  return name.split('_')[0];
}


const calc_options = (options) =>{

}
const txt_options = (options, flag=true)=>{
  // var strarr = []
  var str = "";
 
  options.map((opt)=>{
    if(opt.values.length >0){
      str = str + format_name_uscore(opt.title)+ " : " ; 
      opt.values.map((val)=>{
        str = str+val.value+", ";
      });
      str += "; ";
    }
    });
    if(options.length === 0 && flag){
      return "No customisation."
    }
  return str
}
const CDCard = props => {
  const [imageLoaded, setImageLoaded] = useState(false);
  var count_opt=0;
  var count_dish= props.num;
  var txt;
  return (
    <Wrapper
      className={props.className}
      centered={props.centered}
      onClick={props.onClick}
      >
      
      <Image
        src={props.image}
        centered={props.centered}
        onLoad={() => setImageLoaded(true)}
        isLoaded={imageLoaded}
      />
      <TextWrapper centered={props.centered}>
        <Title><b>#{count_dish}</b> {props.dish.name} {' '} x {props.dish.dishCount} 
        </Title>
        <Price><CurrencySymbol/> {props.dish.totalPrice.toFixed(2)}</Price>
        {props.options.map((opt)=>{
          if(props.options.length >0){
              count_opt +=1;
              txt = txt_options(opt, props.customisations);
              if(txt !== "")
                return(
                  <Text key={count_opt}><b>#{count_opt}</b> {txt}<OptPrice>{}</OptPrice></Text>
                );
          }
        })}
        {props.children}
      </TextWrapper>
    </Wrapper>
  );
};

CDCard.propTypes = {
  image: PropTypes.string,
  title: PropTypes.string.isRequired,
  text: PropTypes.string,
  price: PropTypes.number, 
  allergen: PropTypes.bool,
  options: PropTypes.array,
  centered: PropTypes.bool,
  children: PropTypes.object,
  className: PropTypes.string,
  num: PropTypes.number,
  remove: PropTypes.bool,
  customisations:PropTypes.bool,
  dish:PropTypes.object,
  onClickAllergenInfo: PropTypes.func,
  onClickCustom: PropTypes.func
};

CDCard.defaultProps = {
  title: 'Example'
};

export default CDCard;

const Wrapper = styled.div`
  
  width: 100%;
  min-height:60px;
  background: white;
  cursor: pointer;
  border-radius: 5px;
  padding: 20px;
  box-shadow: 0 0.75rem 1.5rem rgba(18, 38, 63, 0.03);
  transition: all 0.3s ease-out;
  transform: translateZ(0);
  margin-top:10px;
  overflow-y:scroll;

  &:hover {
    box-shadow: rgba(45, 45, 45, 0.05) 0px 2px 2px,
      rgba(49, 49, 49, 0.05) 0px 4px 4px, rgba(42, 42, 42, 0.05) 0px 8px 8px,
      rgba(32, 32, 32, 0.05) 0px 16px 16px, rgba(49, 49, 49, 0.05) 0px 32px 32px,
      rgba(35, 35, 35, 0.05) 0px 64px 64px;
    transform: translate(0, -4px);
  }

  &:hover img {
    box-shadow: rgba(45, 45, 45, 0.02) 0px 2px 2px,
      rgba(49, 49, 49, 0.02) 0px 4px 4px, rgba(42, 42, 42, 0.02) 0px 8px 8px,
      rgba(32, 32, 32, 0.02) 0px 16px 16px, rgba(49, 49, 49, 0.02) 0px 32px 32px,
      rgba(35, 35, 35, 0.02) 0px 64px 64px;
    transform: translate(0, -2px);
  }

  ___CSS_0___
`;

const Title = styled.h2`
  font-size: 1rem;
  font-weight:600;
  color: #333333;
  margin: 15px 0 5px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;

  ___CSS_0___
`;

const Image = styled.img`
  display: flex;
  width: calc(100% - 20px);
  margin: -30px auto 0px;
  border-radius: 8px;
  box-shadow: 0 2px 10px 0 rgba(0, 0, 0, 0.04);
  transition: box-shadow 0.3s ease-out, transform 0.3s ease-out,
    opacity 0.1s ease-out;
  transition-delay: 0.1s;
  opacity: 0;
  @media (min-width: 450px) {
    width: 60%;
  }

  ___CSS_0___

  ___CSS_1___
`;

const TextWrapper = styled.div`
  ___CSS_0___
`;

const Text = styled.div`
  margin: 14px 0px 5px 10px;
  font-size:0.8rem;
  color: #2f4f4f;
`;

const Price = styled.h2`
  font-size: 1rem;
  font-weight:600;
  color: #2f4f4f;
  margin: 5px 0 5px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  position: absolute;
  right: 16px;
  top: 0px;
`;

const RemoveBtn = styled.div`
  font-size: 1.35rem;
  font-weight:600;
  color: #3aa8f2;
  margin: 5px 0 5px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  position: absolute;
  left: 15px;
  bottom: 0px;
`;

const Veg = styled.h3`
  font-size: 0.9rem;
  font-weight:600;
  color: gray;
  margin: 6px 0 5px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  position: absolute;
  left: 20px;
  bottom: 5px;
`;

const OptPrice = styled.h3`
  font-size: 0.9rem;
  font-weight:600;
  color: gray;
  margin: 6px 0 5px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  position: inherit;
  left:100%;
  bottom:25%;
`;