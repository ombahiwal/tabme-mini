import React from 'react';
import PropTypes from 'prop-types';
import { makeStyles } from '@material-ui/core/styles';
import AppBar from '@material-ui/core/AppBar';
import Tabs from '@material-ui/core/Tabs';
import Tab from '@material-ui/core/Tab';
import Typography from '@material-ui/core/Typography';
import Box from '@material-ui/core/Box';
import EditMenu from './EditMenuComponent';
import CreateMenu from './CreateMenuComponent';
import MenuPreview from './MenuPreviewComponent';
import Cookies from 'universal-cookie';
const cookies = new Cookies();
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
    color:'#eb4034',
    backgroundColor: "#cfd8dc",
    '&&:hover': {
      backgroundColor: '#ffffff',
    }
  },
  appBar: {
    background:'#282c34',
    zIndex: theme.zIndex.drawer + 1,
    transition: theme.transitions.create(['width', 'margin'], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.leavingScreen,
    }),
  },
}));

export default function MenuCreator() {
  const classes = useStyles();
  const [value, setValue] = React.useState(0);

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  return (
    <div className={classes.root}>
      <AppBar className={classes.appBar} position="static">
        <Tabs value={value} onChange={handleChange} aria-label="simple tabs example">
          <Tab label="Create Menu" {...a11yProps(0)} />
          <Tab label="Modify" {...a11yProps(1)} />
          <Tab label="Preview" {...a11yProps(2)} />
        </Tabs>
      </AppBar>
      <TabPanel value={value} index={0}>
        <CreateMenu/>
      </TabPanel>
      <TabPanel value={value} index={1}>
        <EditMenu/>
      </TabPanel>
      <TabPanel value={value} index={2}>
        { <MenuPreview restaurant={cookies.get('gastro')}/>}
      </TabPanel>
     
    </div>
  );
}
