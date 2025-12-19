import React, {Component} from 'react';
import {Form, Button, Alert, Image} from 'react-bootstrap';
import { Redirect } from "react-router-dom";
import {connect} from 'react-redux';
import LoadingOverlay from 'react-loading-overlay';
import { Link } from "react-router-dom";
import Cookies from 'universal-cookie';
import AuthService from '../services/auth.service';
const ENV = require('../services/env-vars');
const cookies = new Cookies();
const Action  = require('../redux/actions/index');

class GastroLogin extends Component{

    state = {
        redirect:"/login",
        status:false,
        alert:{show:false,variant:null},
        response:null,
        loading:false
    };

    constructor(props){
        super(props);
        props.setRestaurant({_id:"test", rname:""});
    }

    handleSubmit = async (event) => {       
        event.preventDefault();        
        this.setState({loading:true});
        try {
            const response = await AuthService.login(this.email.value, this.pass.value);
            console.log(response.data);
            if(response.data.login){                        
                // Set user in Redux Store 
                const user_data = response.data.data.gastro;
                // Dispatch to store
                this.props.setRestaurant(user_data);
                // Cookie set  
                console.log(user_data);                      
                cookies.set('gastro', user_data, { path: '/' });
                cookies.set('token', response.data.token, {path: '/'});
                // Display Login Success
                this.setState({
                    redirect:"/dashboard",
                    status:true,
                    alert:{show:true, variant:"success"},
                    response:response.data.response
                });
            }else{
                // Login Failure
                // Display Login Failure
                this.setState({
                    redirect:"/login",
                    status:true,
                    alert:{show:true, variant:"danger"},
                    response:response.data.response
                });
            }
        } catch (error) {
            console.log(error);
            this.setState({
                redirect:"/login",
                status:true,
                alert:{show:true, variant:"warning"},
                response:"Some Error Occured! - Please try again later."
            });
        }
        this.setState({loading:false});
    };

    handleEmailChange = (e) => {
        // this.email= e.target.value;
    }

    handlePasswordChange = (e) => {
        // this.password= e.target.value;
    }

    renderLoginPage = () => {
        const {alert, response, redirect, loading} = this.state;
        return (
            <React.Fragment>
                <LoadingOverlay
                    active={loading}
                    spinner
                    text='Checking Credentials...'
                >

                <div className="container h-200 d-flex justify-content-center">
                <div className="jumbotron my-auto align-items-center ">
                <Form onSubmit={this.handleSubmit} method="post">
                <div className="login-form col-12 m-1">
                        <span className="logo">
                            tabme<span className="greendot">.</span>
                        </span>
                        <input type="hidden" id="auto-toggle" value={!autoToggle}/>
                    <input type="hidden" id="auto-print-toggle" value={!autoPrintToggle}/>

                <br/>
                <hr/>
                <center><h5>Dashboard Login</h5></center>
                <hr/>
                {this.state.alert.show && <Alert variant={this.state.alert.variant}>{this.state.response}</Alert>}
                {this.state.alert.show && <Redirect to={this.state.redirect}/>}
                        <Form.Group controlId="formBasicEmail">
                            <Form.Label></Form.Label>
                            <Form.Control ref={node => (this.email = node)} name="email" type="email" placeholder="Enter email" />
                            <Form.Text className="text-muted">
                            </Form.Text>
                        </Form.Group>
                        <Form.Group controlId="formBasicPassword">
                            <Form.Control onChange={this.handlePasswordChange} ref={node => (this.pass = node)} name="pass" type="password" placeholder="Password" />
                        </Form.Group>
                        <Form.Group controlId="formBasicCheckbox">
                            {/* <Form.Check type="checkbox" label="Keep me logged" /> */}
                        </Form.Group>
                        <Button variant="success" type="submit">
                            Login
                        </Button> 
                        <hr/>
                        <Link to="/register">New to tabme? - register here.</Link>
                </div>
                
                </Form>
                <br/>
                <span>
                    <small>
                   TNC
                    </small>
                </span>
                </div>
                </div>
                </LoadingOverlay>
            </React.Fragment>
        );
    }

    renderRegisterPage(){
        return (
            <div>Registration Page</div>
        );
    }

    render(){
        // Logic for choosing the page.
        return(
            this.renderLoginPage()
        );
    }
}


const mapStateToProps = state => {
    return {
        }
  }
const mapDispatchToProps = dispatch =>{
    return {
        setRestaurant: (restaurant) => dispatch(Action.setRestaurant(restaurant)),
        
    }
}


export default connect(
    mapStateToProps,
     mapDispatchToProps
)(GastroLogin);