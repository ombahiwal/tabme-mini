// Active Menu, Current Menu Being Edited from store.

import React, { useEffect } from 'react';
import {useDispatch, useSelector} from 'react-redux';
import PropTypes from 'prop-types';
import { makeStyles } from '@material-ui/core/styles';
import AppBar from '@material-ui/core/AppBar';
import Tabs from '@material-ui/core/Tabs';
import Tab from '@material-ui/core/Tab';
import Typography from '@material-ui/core/Typography';
import Box from '@material-ui/core/Box';
import EditMenu from './EditMenuComponent';
import CreateMenu from './CreateMenuComponent';
import Menu6 from './PreviewMenu';
import Cookies from 'universal-cookie';
import dataService from '../services/data-service';

var cookies = new Cookies();

function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box p={3}>
          <Typography component="span">{children}</Typography>
        </Box>
      )}
    </div>
  );
}

TabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.any.isRequired,
  value: PropTypes.any.isRequired,
};



function a11yProps(index) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
}

const useStyles = makeStyles((theme) => ({
  root: {
    flexGrow: 1,
    backgroundColor: theme.palette.background.paper,
  },
  served:{
      fontWeight:500,
    color:'#eb4034',
    backgroundColor: "#cfd8dc",
    '&&:hover': {
      backgroundColor: '#ffffff',
    }
  },
  appBar: {
      color:'red',
    background:'white',
    zIndex: theme.zIndex.drawer + 1,
    transition: theme.transitions.create(['width', 'margin'], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.leavingScreen,
    }),
  },
}));

export default function MenuPreview(props) {
  const classes = useStyles();
  const [value, setValue] = React.useState(0);
  var [menu, setMenu] = React.useState(useSelector(state => state.menu));
  var [menu_active, setMenuActive] = React.useState(false);
  const [current_tab, setCurrentTab] = React.useState(0);
  var restaurant = props.restaurant;

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  useEffect(() => {
    // Logic for Active Menu from cookies.
    // Fetch menus
    setTimeout(async () => {
      var fetched_menus = await dataService.getMenus({ restaurant_id: restaurant._id }).then((data, err)=>{
        if(!err){
          data.data.menus.map((a_menu)=>{
            if(a_menu._id === restaurant.active_menu_id){
              // set active menu
              // console.log(a_menu);
              // menu_active = a_menu;
              setMenuActive(a_menu);
            }
          });
        }
     
      });
      // if (fetched_menus) {
      //   console.log(fetched_menus, restaurant.active_menu_id, restaurant._id);

      //   fetched_menus.data.menus.map((a_menu)=>{
      //     if(a_menu._id === restaurant.active_menu_id){
      //       // set active menu
      //       menu_active = a_menu;
      //     }
      //   });
      // }
      
    }, 0);
    // console.log(menu_active);
  }, []);
  // console.log(menu_active);
  return (
    <div className={classes.root}>
      <AppBar className={classes.appBar} position="static">
        <Tabs value={value} onChange={handleChange} aria-label="simple tabs example">
          <Tab label="Current" {...a11yProps(0)} onClick={()=>{setCurrentTab(0)}}/>
          <Tab label="Active" {...a11yProps(1)} onClick={()=>{setCurrentTab(1)}} />
          {/* <Tab label="Preview" {...a11yProps(2)} /> */}
        </Tabs>
      </AppBar>

      <TabPanel value={value} index={1}>
        {(menu_active && current_tab === 1) && <Menu6 restaurant={restaurant} menu={menu_active}/>}
        {!menu_active && <h4><br/> No Menu Selected.</h4>}
      </TabPanel>

      <TabPanel value={value} index={0}>
        {(menu.name && current_tab === 0) && <Menu6 restaurant={restaurant} menu={menu}/>}
        {!menu.name && <h4><br/> No Menu Selected.</h4>}
      </TabPanel>
     
    </div>
  );
}
