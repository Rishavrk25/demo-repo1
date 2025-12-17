import React, { useState } from 'react'
import Icons from "../data/Icons";
import axios from 'axios';
import { API_BASE_URL } from "../config/api.config";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'General Inquiry',
    message: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      const token = localStorage.getItem('token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const response = await axios.post(
        `${API_BASE_URL}/contact/submit`,
        formData,
        { headers }
      );

      if (response.data.success) {
        setSuccess(true);
        setFormData({
          name: '',
          email: '',
          phone: '',
          subject: 'General Inquiry',
          message: ''
        });
        setTimeout(() => setSuccess(false), 5000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send message. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
            <div className="bg-orange-50 py-12 sm:py-14 md:py-16 text-center px-4 animate-fadeIn">
              <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl text-gray-900 mb-3 sm:mb-4 animate-fadeInDown">Get in Touch</h1>
              <p className="text-gray-600 max-w-2xl mx-auto text-base sm:text-lg animate-fadeInUp delay-100">Have a question or a custom request? We are here to serve you.</p>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14 md:py-16">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 md:gap-16">
                
                {/* Contact Form */}
                <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 animate-fadeInLeft">
                  <h2 className="font-serif text-2xl font-bold text-gray-900 mb-6">Send us a Message</h2>
                  
                  {success && (
                    <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700 flex items-center gap-2">
                      <Icons.CheckCircle className="w-5 h-5" />
                      <span>Thank you! Your message has been sent successfully.</span>
                    </div>
                  )}

                  {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                      {error}
                    </div>
                  )}

                  <form className="space-y-6" onSubmit={handleSubmit}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Your Name *</label>
                        <input 
                          type="text" 
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          required
                          className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition-shadow duration-300 focus:shadow-md" 
                          placeholder="Enter your name" 
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Email Address *</label>
                        <input 
                          type="email" 
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          required
                          className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition-shadow duration-300 focus:shadow-md" 
                          placeholder="Enter your email" 
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number (Optional)</label>
                      <input 
                        type="tel" 
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition-shadow duration-300 focus:shadow-md" 
                        placeholder="Enter your phone number" 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Subject *</label>
                      <select 
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition-shadow duration-300 focus:shadow-md"
                      >
                        <option>General Inquiry</option>
                        <option>Order Status</option>
                        <option>Custom Order Request</option>
                        <option>Wholesale Inquiry</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Message *</label>
                      <textarea 
                        rows="4" 
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition-shadow duration-300 focus:shadow-md" 
                        placeholder="How can we help you?"
                      ></textarea>
                    </div>
                    <button 
                      type="submit"
                      disabled={loading}
                      className={`w-full bg-pink-600 text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-pink-200 hover:bg-pink-700 transition-all duration-300 transform hover:scale-[1.02] flex items-center justify-center gap-2 ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
                    >
                      {loading ? (
                        <>
                          <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                          Sending...
                        </>
                      ) : (
                        <>
                          <Icons.Send className="w-5 h-5" />
                          Send Message
                        </>
                      )}
                    </button>
                  </form>
                </div>

                {/* Contact Info */}
                <div className="space-y-8 animate-fadeInRight delay-200">
                  <div>
                    <h2 className="font-serif text-2xl font-bold text-gray-900 mb-6">Contact Information</h2>
                    <p className="text-gray-600 mb-8">
                      We love hearing from our community of devotees. Feel free to reach out to us through any of the channels below.
                    </p>
                  </div>

                  <div className="space-y-6">
                    <div className="flex items-start gap-4 p-6 bg-white rounded-xl shadow-sm border border-orange-50 hover:shadow-md transition-shadow duration-300 group">
                      <div className="p-3 bg-orange-100 text-orange-600 rounded-lg group-hover:bg-orange-600 group-hover:text-white transition-colors duration-300">
                        <Icons.MapPin className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900 mb-1">Visit Our Workshop</h3>
                        <p className="text-gray-600 text-sm">108 Krishna Colony, Parikrama Marg,<br/> Vrindavan, Uttar Pradesh 281121</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-4 p-6 bg-white rounded-xl shadow-sm border border-orange-50 hover:shadow-md transition-shadow duration-300 group">
                      <div className="p-3 bg-pink-100 text-pink-600 rounded-lg group-hover:bg-pink-600 group-hover:text-white transition-colors duration-300">
                        <Icons.Mail className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900 mb-1">Email Us</h3>
                        <p className="text-gray-600 text-sm">namaste@kanhakichhav.com</p>
                        <p className="text-gray-400 text-xs mt-1">We usually reply within 24 hours</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-4 p-6 bg-white rounded-xl shadow-sm border border-orange-50 hover:shadow-md transition-shadow duration-300 group">
                      <div className="p-3 bg-blue-100 text-blue-600 rounded-lg group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
                        <Icons.Phone className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900 mb-1">Call Us</h3>
                        <p className="text-gray-600 text-sm">+91 98765 43210</p>
                        <p className="text-gray-400 text-xs mt-1">Mon - Sat, 9am - 7pm IST</p>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>
  )
}

export default Contact