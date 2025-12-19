import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import Button from '@material-ui/core/Button';
import { readString } from 'react-papaparse'

// const util = require('util'),
    // request = util.promisify(require('request')),
    // const fs = require('fs');
    // fsp = fs.promises;

const MenuImporter = (props) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [aboutExpand, setAboutExpand] = useState(false);  
  const [csvFile, setCsvFile] = useState(null);
  const buttonRef = React.createRef()

   if(!aboutExpand){  

   }else{

   }

   const submit = () => {
    const file = csvFile;
    const reader = new FileReader();
    var tupples = new Array();
    var menuData = new Object({
        categories:[],
        subcategories:[],
        dishes:[]
    })
    reader.onload = function(e) {
        const text = e.target.result;
        readString(text, {
            worker: true,
            complete: (results) => {
                console.log(results.data);
                menuData['owner_id'] = props.restaurant._id
                results.data.map((row)=>{
                    // Push categories 
                    if(row[0].length && !menuData.categories.includes(row[0])){
                        menuData.categories.push(row[0])
                    }
                    // Push subcategories
                    if(row[1].length && !menuData.subcategories.includes(row[1])){
                        menuData.subcategories.push(row[1])
                    }
                    // Push Dishes
                    var dishPrice = row[6].replace(',', '.');
                    menuData.dishes.push({    
                        name:row[3],
                        category:row[0],
                        subcategory:row[1],
                        description:row[4],
                        price:parseFloat(dishPrice)
                    });
                    props.getMenuData(menuData)
                })
                tupples.push(results.data);
            }
          });
        console.log(tupples)
    }
        reader.readAsText(file);
    }

   function readFileAndParse(){

   }

   useEffect(()=>{

    readFileAndParse()
   }, []);

   return (
    <div>
        <Button  onClick={(e) => {
                    e.preventDefault()
                    if(csvFile)submit()
                }}>Submit</Button>
        <input
                type='file'
                accept='.csv'
                id='csvFile'
                onChange={(e) => {
                    setCsvFile(e.target.files[0]);
                    console.log('file selected')
                }}
            ></input>

    </div>
  );
};

MenuImporter.propTypes = {
};


export default MenuImporter;
