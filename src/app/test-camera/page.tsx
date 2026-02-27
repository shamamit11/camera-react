'use client';

import React, { useState, useRef } from 'react';
import Webcam from 'react-webcam';
import styles from './test-camera.module.scss';

interface CameraModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (files: File[]) => void;
}

const CameraModal: React.FC<CameraModalProps> = ({ isOpen, onClose, onSubmit }) => {
  const webcamRef = useRef<Webcam>(null);
  const [capturedImages, setCapturedImages] = useState<File[]>([]);

  const capture = () => {
    console.log('Capture button clicked');
    const imageSrc = webcamRef.current?.getScreenshot();
    if (!imageSrc) {
      console.error('Failed to capture image: getScreenshot returned null');
      alert('Failed to capture photo. Check camera permissions.');
      return;
    }
    fetch(imageSrc)
      .then((res) => {
        if (!res.ok) {
          throw new Error('Failed to fetch image blob');
        }
        return res.blob();
      })
      .then((blob) => {
        const file = new File([blob], `capture-${Date.now()}.jpg`, { type: 'image/jpeg' });
        setCapturedImages((prev) => [...prev, file]);
        console.log('Captured image:', file.name);
      })
      .catch((error) => {
        console.error('Error capturing image:', error);
        alert('Error capturing photo.');
      });
  };

  const handleSubmit = () => {
    console.log('Camera submit button clicked, images:', capturedImages);
    if (capturedImages.length > 0) {
      onSubmit(capturedImages);
      console.log('Camera onSubmit called with:', capturedImages);
    } else {
      console.warn('No camera images to submit');
      alert('No photos to submit.');
    }
    setCapturedImages([]);
    onClose();
  };

  const handleCancel = () => {
    console.log('Camera cancel button clicked');
    setCapturedImages([]);
    onClose();
  };

  return (
    <div className={isOpen ? styles.cameraModal : styles.hidden}>
      <div className={styles.cameraModalContent}>
        <Webcam
          audio={false}
          ref={webcamRef}
          screenshotFormat="image/jpeg"
          width="100%"
          videoConstraints={{ facingMode: 'environment' }}
          onUserMediaError={(error) => {
            console.error('Webcam error:', error);
            alert('Camera access denied or unavailable.');
          }}
        />
        <div className={styles.cameraControls}>
          <button onClick={capture} className={styles.cameraButton}>
            Capture Photo
          </button>
          <button
            onClick={handleSubmit}
            className={styles.cameraButton}
            disabled={capturedImages.length === 0}
          >
            Submit Photos
          </button>
          <button onClick={handleCancel} className={styles.cameraButton}>
            Cancel
          </button>
        </div>
        <div className={styles.capturedImages}>
          {capturedImages.map((file, index) => (
            <img
              key={`camera-${index}`}
              src={URL.createObjectURL(file)}
              alt={`Captured photo ${index + 1}`}
              className={styles.capturedImage}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

const TestCameraPage: React.FC = () => {
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [galleryImages, setGalleryImages] = useState<File[]>([]);
  const [submittedFiles, setSubmittedFiles] = useState<File[]>([]);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const handleCameraSubmit = (files: File[]) => {
    console.log('Camera handleSubmit called with files:', files);
    files.forEach((file, index) => {
      console.log(`Camera File ${index + 1}:`, file.name, file.size, file.type);
    });
    setSubmittedFiles(files);
    alert(`Submitted ${files.length} camera photos`);
  };

  const triggerGallery = () => {
    if (galleryInputRef.current) {
      galleryInputRef.current.click();
    }
  };

  const handleGalleryInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length > 0) {
      console.log('Gallery files selected:', files);
      files.forEach((file, index) => {
        console.log(`Gallery File ${index + 1}:`, file.name, file.size, file.type);
      });
      setGalleryImages(files);
      setSubmittedFiles(files);
      alert(`Selected ${files.length} gallery photos`);
    }
    // Reset input to allow re-selecting the same files
    e.target.value = '';
  };

  return (
    <div className={styles.container}>
      <h1>Test Camera and Gallery Capture</h1>
      <div className={styles.inputButtons}>
        <button
          onClick={() => setIsCameraOpen(true)}
          className={styles.openCameraButton}
        >
          Open Camera
        </button>
        <button
          onClick={triggerGallery}
          className={styles.browsePicturesButton}
        >
          Browse Pictures
        </button>
        <input
          type="file"
          ref={galleryInputRef}
          accept="image/jpeg,image/jpg,image/png"
          multiple
          style={{ display: 'none' }}
          onChange={handleGalleryInputChange}
        />
      </div>
      <CameraModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onSubmit={handleCameraSubmit}
      />
      {galleryImages.length > 0 && (
        <div className={styles.galleryImages}>
          <h2>Selected Gallery Images:</h2>
          <div className={styles.capturedImages}>
            {galleryImages.map((file, index) => (
              <img
                key={`gallery-${index}`}
                src={URL.createObjectURL(file)}
                alt={`Gallery photo ${index + 1}`}
                className={styles.capturedImage}
              />
            ))}
          </div>
        </div>
      )}
      {submittedFiles.length > 0 && (
        <div className={styles.submittedFiles}>
          <h2>Submitted Files:</h2>
          <ul>
            {submittedFiles.map((file, index) => (
              <li key={index}>
                File {index + 1}: {file.name} ({(file.size / 1024).toFixed(2)} KB)
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default TestCameraPage;