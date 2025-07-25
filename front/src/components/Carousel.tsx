import React, { Component } from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css"; 
import "slick-carousel/slick/slick-theme.css";

export default class SimpleSlider extends Component {
    render () {
        const settings = {
            dots: true,
            infinite: true,
            autoplay: true,
            autoplayspeed: 100,
            speed: 500,
            slidesToShow: 1,
            slidesToScroll: 1
        };
        return (
                <Slider {...settings}>
                    <div className='w-full h-96'>
                        <img src='img/01.jpg' className='object-cover brightness-50'></img>
                    </div>
                    <div className='w-full h-96'>
                        <img src='img/02.jpg' className='object-cover brightness-50'></img>
                    </div>
                    <div className='w-full h-96'>
                        <img src='img/03.jpg' className='object-cover brightness-50'></img>
                    </div>
                    <div className='w-full h-96'>
                        <img src='img/04.jpg' className='object-cover brightness-50'></img>
                    </div>
                </Slider>
        )
    }
}