import React, { useEffect,useState } from "react";
import api from "../helpers/api";
import { Link } from "react-router-dom";
import renderHTML from "../helpers/renderHTML";

const Privacy = () => {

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

                    api.get('/cms/get-cms/privacy'),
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
            <section className="main_slider d-flex align-items-center justify-content-center" style={{ minHeight: 320 }}>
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
                <div className="inner-banner-sec" style={{ backgroundImage: `url(${process.env.REACT_APP_UPLOAD_URI}/${cms[0]?.image1})` }}>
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
                        <h2>{cms[1]?.title}</h2>
                        <p dangerouslySetInnerHTML={renderHTML(cms[1]?.text1)} />
                    </div>
                </div>
            </section>

        </>
    )
}

export default Privacy
