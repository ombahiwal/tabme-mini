import React from 'react';
import ListItem from '@material-ui/core/ListItem';
import ListItemIcon from '@material-ui/core/ListItemIcon';
import ListItemText from '@material-ui/core/ListItemText';
import ListSubheader from '@material-ui/core/ListSubheader';
import DashboardIcon from '@material-ui/icons/Dashboard';
import RestaurantIcon from '@material-ui/icons/Restaurant';
import PeopleIcon from '@material-ui/icons/People';
import StorefrontIcon from '@material-ui/icons/Storefront';
import BarChartIcon from '@material-ui/icons/BarChart';
import MenuBookIcon from '@material-ui/icons/MenuBook';
import CropFreeIcon from '@material-ui/icons/CropFree';

export const mainListItems = (
  <div>


    <ListItem button>
      <ListItemIcon>
        <DashboardIcon />
      </ListItemIcon>
      <ListItemText primary="Dashboard" />
    </ListItem>
    <ListItem button>
      <ListItemIcon>
        <RestaurantIcon />
      </ListItemIcon>
      <ListItemText primary="Past Orders" />
    </ListItem>
    <ListItem button>
      <ListItemIcon>
        <PeopleIcon />
      </ListItemIcon>
      <ListItemText primary="Customers" />
    </ListItem>
    <ListItem button>
      <ListItemIcon>
        <BarChartIcon />
      </ListItemIcon>
      <ListItemText primary="Analytics" />
    </ListItem>
  
  </div>
);

export const secondaryListItems = (
  <div>
    
    <ListSubheader inset>Restaurant</ListSubheader>
    <ListItem button>
      <ListItemIcon>
        <StorefrontIcon/>
      </ListItemIcon>
      <ListItemText primary="Profile" />
    </ListItem>
    
    <ListItem button>
      <ListItemIcon>
        <MenuBookIcon />
      </ListItemIcon>
      <ListItemText primary="Menu Creator" />
    </ListItem>

    <ListItem button>
      <ListItemIcon>
        <CropFreeIcon/>
      </ListItemIcon>
      <ListItemText primary="QR Generator" />
    </ListItem>

    <ListItem button>
      <ListItemIcon>
        <CropFreeIcon/>
      </ListItemIcon>
      <ListItemText primary="QR Generator" />
    </ListItem>


    
  </div>
);