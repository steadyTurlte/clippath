import React, { useState } from "react";
import Image from "next/image";
import Thumb from "public/images/trial-thumb.png";

interface TrialData {
  title?: string;
  description?: string;
  image?: string;
}

interface TrialProps {
  data?: TrialData;
}

const Trial = ({ data }: TrialProps) => {
  const trialData = data || {
    title: "Get Started With the free trail",
    description: "Welcome to our professional clipping path service, where we provide high-quality and affordable image editing solutions to businesses and individuals around the world.",
    image: ""
  };

  const [form, setForm] = useState({ name: '', email: '', service: '', message: '', cloudLink: '', termsAccepted: false });
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('submitting');
    setStatusMessage('');
    try {
      const res = await fetch('/api/trial/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setStatus('success');
        setStatusMessage(json.message);
        setForm({ name: '', email: '', service: '', message: '', cloudLink: '', termsAccepted: false });
      } else {
        setStatus('error');
        setStatusMessage(json.message || 'Something went wrong. Please try again.');
      }
    } catch {
      setStatus('error');
      setStatusMessage('Network error. Please try again.');
    }
  };

  return (
    <section className="section trial">
      <div className="container">
        <div className="row">
          <div className="col-12">
            <div className="section__header">
              <p
                className="h6 sub-title "
                data-aos="fade-up"
                data-aos-duration="600"
                data-aos-delay="100"
              >
                contact now
              </p>
              <h2
                className="h2 title "
                data-aos="fade-up"
                data-aos-duration="600"
                data-aos-delay="100"
              >
                {trialData.title}
              </h2>
              <div
                className="paragraph "
                data-aos="fade-up"
                data-aos-duration="600"
                data-aos-delay="100"
              >
                <p>
                  {trialData.description}
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="row gaper">
          <div className="col-12 col-xl-6">
            <div className="trial__thumb">
              <Image
                src={trialData.image || Thumb}
                alt="Trial Image"
                width={600}
                height={400}
                style={{
                  objectFit: "cover",
                  width: "100%",
                  height: "100%",
                  borderRadius: "8px"
                }}
              />
            </div>
          </div>
          <div className="col-12 col-xl-6">
            <div className="trial__form">
              <form onSubmit={handleSubmit}>
                {status === 'success' && (
                  <div style={{ padding: '12px 16px', marginBottom: '16px', background: '#dcfce7', color: '#166534', borderRadius: '6px', borderLeft: '4px solid #22c55e' }}>
                    {statusMessage}
                  </div>
                )}
                {status === 'error' && (
                  <div style={{ padding: '12px 16px', marginBottom: '16px', background: '#fee2e2', color: '#b91c1c', borderRadius: '6px', borderLeft: '4px solid #ef4444' }}>
                    {statusMessage}
                  </div>
                )}
                <div
                  className="form-group-wrapper "
                  data-aos="fade-up"
                  data-aos-duration="600"
                  data-aos-delay="100"
                >
                  <div className="form-group-single">
                    <label htmlFor="trialName">full name*</label>
                    <input
                      type="text"
                      name="name"
                      id="trialName"
                      placeholder="enter your name"
                      value={form.name}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="form-group-single">
                    <label htmlFor="trialEmail">email address*</label>
                    <input
                      type="email"
                      name="email"
                      id="trialEmail"
                      placeholder="enter your email"
                      value={form.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
                <div className="form-group-single">
                  <p>select service*</p>
                  <select
                    name="service"
                    className="select-services"
                    value={form.service}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Our Services</option>
                    <option value="Background Remove">Background Remove</option>
                    <option value="Clipping Path">Clipping Path</option>
                    <option value="Photo Manipulation">Photo Manipulation</option>
                    <option value="Multiple Background">Multiple Background</option>
                  </select>
                </div>
                <div className="form-group-single">
                  <label htmlFor="trialMessage">your message</label>
                  <textarea
                    name="message"
                    id="trialMessage"
                    placeholder="Type Here"
                    value={form.message}
                    onChange={handleChange}
                  ></textarea>
                </div>
                <div className="drag">
                  <div className="drag__content">
                    <input type="file" name="trail-file" id="trialFile" />
                    <p>Drag & Drop Files Here</p>
                    <p>or</p>
                    <p>browse file</p>
                  </div>
                  <p>
                    If the size is more than 50 Mb, share your images via cloud
                    (Google Drive, Dropbox)
                  </p>
                </div>
                <div className="form-group-single">
                  <input
                    type="text"
                    name="cloudLink"
                    id="trialCloudLink"
                    placeholder="paste the link here"
                    value={form.cloudLink}
                    onChange={handleChange}
                  />
                </div>
                <div className="group-radio">
                  <input
                    type="checkbox"
                    name="termsAccepted"
                    id="readTerms"
                    checked={form.termsAccepted}
                    onChange={handleChange}
                  />
                  <label htmlFor="readTerms">
                    I have read and agree to the Terms & Conditions
                  </label>
                </div>
                <div className="cta__group">
                  <button
                    type="submit"
                    className="btn btn--primary"
                    disabled={status === 'submitting'}
                  >
                    {status === 'submitting' ? 'Submitting...' : 'Submit Now'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Trial;
