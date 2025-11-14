import React, { useEffect,useState } from "react";
import api from "../helpers/api";
import { Link } from "react-router-dom";
import renderHTML from "../helpers/renderHTML";

const About = () => {
const [loading, setLoading] = useState(true);
const [err, setErr] = useState(null);
const [cms, setCms] = useState([]);
const [cmsErr, setCmsErr] = useState(null);

useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      setErr(null);
      try {
        const [cmsRes] = await Promise.all([

          api.get('/cms/get-cms/about'), 
        ]);

        if (!mounted) return;

        const cmsRows = Array.isArray(cmsRes?.data?.data) ? cmsRes.data.data : [];

        setCms(cmsRows);
      } catch (e) {
        console.error(e);
        setErr('Failed to load content. Please try again.');
         setCmsErr('CMS failed to load.');
      } finally {
        setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);


  if (loading) {
    return (
      <section className="main_slider d-flex align-items-center justify-content-center" style={{minHeight: 320}}>
        <div className="spinner-border" role="status" aria-label="Loading..." />
      </section>
    );
  }

  if (err) {
    return (
      <section className="main_slider">
        <div className="container py-5">
          <div className="alert alert-danger mb-0">{err}</div>
        </div>
      </section>
    );
  }

    return (
        <>
            <section>
                <div className="inner-banner-sec"  style={{backgroundImage: `url(${process.env.REACT_APP_UPLOAD_URI}/${cms[0]?.image1})` }}>
                    <div className="container">
                        <div className="row">
                            <div className="col-lg-12 col-md-12 col-12">
                                <div className="inner-banner-heading  wow fadeInLeft" data-wow-duration="2s">
                                    <h2> {cms[0]?.title}</h2>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section>
                <div className="inner-about-us-sec">
                    <div className="container">
                        <div className="row" style={{ alignItems: 'center' }}>
                            <div className="col-lg-3 col-md-3 col-12">
                                <div className="inner-about-us-boxs wow fadeInLeft" data-wow-duration="2s">
                                    <img src={`${process.env.REACT_APP_UPLOAD_URI}/${cms[1]?.image1}`} alt="img" />
                                    <h2>{cms[2]?.title}</h2>
                                    <p>We combine cutting-edge printing with a creative approach,
                                     offering high-quality personalised products that make memorable gifts,
                                      stylish accessories, and powerful branding tools.</p>
                                </div>
                            </div>
                            <div className="col-lg-9 col-md-9 col-12">
                                <div className="inner-about-us-text wow fadeInRight" data-wow-duration="2s">
                                    <label>{cms[1]?.title}</label>
                                    <h2>{cms[1]?.subtitle}</h2>
                                    <p dangerouslySetInnerHTML={renderHTML(cms[1]?.text1)} />
                                {/*    <p>Our mission is to make personalisation accessible to everyone,
                                 whether you’re an individual looking for the perfect gift, a business wanting branded merchandise,
                                  or a creative enthusiast eager to explore custom designs. 
                                  Every product we deliver is a blend of durability, detail, and originality, crafted with care to 
                                  ensure it stands out for all the right reasons. 
                                  At iGorilla, your vision meets our technology to create something truly unforgettable. </p>
                                    */}
                                    <img src={`${process.env.REACT_APP_UPLOAD_URI}/${cms[2]?.image1}`} alt="img" />
                                </div>
                            </div>
                        </div>

                        <div className="inner-about-us-bottom-row">
                            <div className="row" style={{ alignItems: 'center' }}>
                                <div className="col-lg-6 col-md-6 col-12">
                                    <div className="inner-about-us-bottom-images wow fadeInUp" data-wow-duration="2s">
                                        <img src={`${process.env.REACT_APP_UPLOAD_URI}/${cms[3]?.image1}`} alt="img" />
                                    </div>
                                </div>
                                <div className="col-lg-6 col-md-6 col-12">
                                    <div className="inner-about-us-bottom-text  wow fadeInDown" data-wow-duration="2s">
                                        <h2>
                                          {cms[3]?.title?.split(' ').slice(0, -1).join(' ')}{' '}
                                          <span>{cms[3]?.title?.split(' ').slice(-1)}</span>
                                        </h2>
                                        <p dangerouslySetInnerHTML={renderHTML(cms[3]?.text1)} />
                                            {/*    <p>We are committed to delivering products that go beyond expectations.
                                            Every design is handled with precision, ensuring colours are vibrant,
                                            prints are durable, and finishes are professional.
                                            We value originality, meaning each item we create is tailored to your requirements,
                                            whether it’s a single customised gift or a bulk order for a business.
                                            With a passion for detail and a dedication to customer satisfaction,
                                            we promise to provide not only high-quality personalised items but also a seamless
                                            service from start to finish. 
                                            Your ideas inspire us, and your trust drives our creativity.</p> */}  
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
            
        </>
    )
}

export default About