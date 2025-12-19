import React, { useCallback, useEffect, useState } from 'react';
import { BrowserRouter as Router, Switch, Route } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Cookies from 'universal-cookie';
import LoadingOverlay from 'react-loading-overlay';
import DefaultPage from './components/defaultPage';
import Cart from './components/CartComponent';
import QRCodeReader from './components/QRReaderComponent';
import UserLogin from './components/LoginComponent';
import Home from './components/HomeComponent';
import Register from './components/RegisterComponent';
import RestaurantWelcome from './components/RestaurantWelcomeComponent';
import Scanned from './components/scannedInterComp';
import Pickup from './components/pickupInterComp';
import Delivery from './components/deliveryInterComp';
import Checkin from './components/CheckinComponent';
import CurrentOrder from './components/CurrentOrderComponent';
import OrderInfo from './components/OrderComponent';
import RestaurantPickup from './components/RestaurantPickupComponent';
import RestaurantDelivery from './components/RestaurantDeliveryComponent';
import MenuRedirect from './components/menuInterComp';
import RestaurantCustomQR from './components/RestaurantCustomQrComponent';
import DataService from './services/data-service';
import StripeCheckout from './components/StripeCheckout';
import CheckoutExternal from './components/CashExternalComponent';
import Menu6 from './components/MenuComponentv6';
import SimpleMapView from './components/SimpleMapViewComponent';
import WebShop from './components/WebShop/WebShop';
import { I18nProvider } from './i18n/index';
import { countryToLocales } from './components/shared/CurrencyFromCode';
import AppLayout from './components/layout/AppLayout';
import * as Actions from './redux/actions';

const cookies = new Cookies();
const objectIdPattern = /^[0-9a-fA-F]{24}$/;
const demoAlias = process.env.REACT_APP_DEMO_ALIAS || 'demo-bistro';

const AppInner = () => {
  const dispatch = useDispatch();
  const restaurant = useSelector((state) => state.restaurant || {});
  const [locale, setLocale] = useState('de-de');
  const [loading, setLoading] = useState(true);

  const updateLocale = useCallback(() => {
    if (restaurant?.country) {
      try {
        setLocale(countryToLocales(restaurant.country));
      } catch (error) {
        console.warn('Failed to map locale for country', error);
      }
    }
  }, [restaurant]);

  useEffect(() => {
    updateLocale();
  }, [updateLocale]);

  const hydrateFromCookie = useCallback(async () => {
    const rememberedRestaurant = cookies.get('gastro');
    const aliasFromCookie = rememberedRestaurant?.alias;
    const alias = aliasFromCookie || demoAlias;
    const possibleObjectId =
      rememberedRestaurant?._id && objectIdPattern.test(rememberedRestaurant._id)
        ? rememberedRestaurant._id
        : objectIdPattern.test(alias)
          ? alias
          : '';

    try {
      const { data } = await DataService.getQRInfo({
        id: possibleObjectId,
        alias,
      });

      if (data?.success) {
        dispatch(Actions.setRestaurant(data.gastro));
        dispatch(Actions.setMenu(data.menu));

        if (!rememberedRestaurant) {
          cookies.set('gastro', data.gastro, { path: '/' });
        }

        const persistedCart = cookies.get('cart');
        if (persistedCart) {
          dispatch(Actions.updateCart(persistedCart));
        }

        if (data.table_number) {
          const parsedTable = Number.parseInt(data.table_number, 10);
          if (!Number.isNaN(parsedTable)) {
            dispatch(Actions.setTableNumber(parsedTable));
          }
        } else {
          const tableFromCookie = Number.parseInt(cookies.get('table_num'), 10);
          if (!Number.isNaN(tableFromCookie)) {
            dispatch(Actions.setTableNumber(tableFromCookie));
          }
        }
      }
    } catch (error) {
      console.error('Unable to restore dining session', error);
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    hydrateFromCookie();
  }, [hydrateFromCookie]);

  if (loading) {
    return (
      <Router>
        <LoadingOverlay active spinner fadeSpeed={200} text="Preparing your dining room...">
          <div className="loading-div2" />
        </LoadingOverlay>
      </Router>
    );
  }

  return (
    <Router>
      <I18nProvider locale={locale}>
        <AppLayout>
          <Switch>
            <Route path="/welcome">
              <RestaurantWelcome table_number="12" />
            </Route>
            <Route path="/register" component={Register} />
            <Route path="/login" component={UserLogin} />
            <Route path="/scan" component={QRCodeReader} />
            <Route path="/webshop" component={WebShop} />
            <Route path="/menu" component={Menu6} />
            <Route path="/home" component={Home} />
            <Route path="/map" component={SimpleMapView} />
            <Route path="/cart" component={Cart} />
            <Route path="/stripe/:session_id" component={StripeCheckout} />
            <Route path="/stripe" component={StripeCheckout} />
            <Route path="/external" component={CheckoutExternal} />
            <Route path="/checkin" component={Checkin} />
            <Route path="/order/current" component={CurrentOrder} />
            <Route path="/r/pickup" component={RestaurantPickup} />
            <Route path="/r/delivery" component={RestaurantDelivery} />
            <Route path="/r/custom" component={RestaurantCustomQR} />
            <Route path="/order/:id" component={OrderInfo} />
            <Route path="/pickup/:id" component={Pickup} />
            <Route path="/delivery/:id" component={Delivery} />
            <Route path="/m/:id" component={MenuRedirect} />
            <Route path="/r/:id" component={Scanned} />
            <Route path="/:id" component={Scanned} />
            <Route exact path="/" component={DefaultPage} />
          </Switch>
        </AppLayout>
      </I18nProvider>
    </Router>
  );
};

export default AppInner;