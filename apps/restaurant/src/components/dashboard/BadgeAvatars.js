import React from 'react';
import Badge from '@material-ui/core/Badge';
import Avatar from '@material-ui/core/Avatar';
import { makeStyles, withStyles } from '@material-ui/core/styles';
const env = require('../../services/env-vars');



  export default function BadgeAvatars(props) {
    // const classes = useStyles();
    const StyledBadge = withStyles((theme) => ({
      badge: {
        backgroundColor: props.state ? "#0ddb0d" : "red",
        color: props.state ? "#0ddb0d" : "red",
        bottom: 2,
        right:2,
        boxShadow: `0 0 0 2px ${theme.palette.background.paper}`,
        '&::after': props.state ? {
          position: 'absolute',
          width: '100%',
          height: '100%',
          borderRadius: '50%',
          animation: '$ripple 1.2s infinite ease-in-out',
          border: '1px solid currentColor',
          content: '""',
        } : {},
      },
      '@keyframes ripple': {
        '0%': {
          transform: 'scale(.8)',
          opacity: 1,
        },
        '100%': {
          transform: 'scale(2.4)',
          opacity: 0,
        },
      },
    }))(Badge);
  
  
    return( <StyledBadge
              overlap="circular"
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'right',
              }}
              variant="dot"
              style={{border:'2px solid white', borderRadius:'50%'}}
             >
              <Avatar alt="Remy Sharp" src={`${env.CDN_URL}/user_public_assets/logos/${props.r_id}.png`} />
            
            </StyledBadge>);

    }
