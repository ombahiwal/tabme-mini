import React, { Component } from "react";

// navigator.serviceWorker.register('notiservice.js');

// function showNotification2() {
//       navigator.serviceWorker.ready.then(function(registration) {
//           console.log('notiserve');
//         registration.showNotification('Vibration Sample', {
//           body: 'Buzz! Buzz!', 
//           tag: 'vibration-sample'
//         });
//       });
   
// }

class SimpleNotification extends Component {
  constructor() {
    super();
    this.showNotification = this.showNotification.bind(this);
  }
  notification;
  componentDidMount() {
    if (!("Notification" in window)) {
      console.log("This browser does not support desktop notification");
    } else {
      Notification.requestPermission();
    }
  }

  showNotification(msg) {

    if (!("Notification" in window)) {
        alert("This browser does not support desktop notification");
      }
    
      // Let's check whether notification permissions have already been granted
      else if (Notification.permission === "granted" || Notification.permission === "default") {
        console.log('notification test');
        // If it's okay let's create a notification
        this.notification = new Notification(msg);
        // showNotification2();
      }
    
      // Otherwise, we need to ask the user for permission
      else if (Notification.permission !== "denied") {
        Notification.requestPermission().then(function (permission) {
          // If the user accepts, let's create a notification
          if (permission === "granted") {
            this.notification = new Notification("Hi there!");
          }
        });
      }

  }

  
  closeNotification() {
    this.notification.close();
   }
}

export default SimpleNotification;