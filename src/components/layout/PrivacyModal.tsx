import React from "react";
import Modal from "../ui/Modal";
import { SITE } from "../../lib/content";

export default function PrivacyModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const h = "mt-6 font-display text-base font-semibold text-snow first:mt-0";
  return (
    <Modal open={open} onClose={onClose} title="Privacy policy" width="max-w-xl">
      <div className="space-y-2 text-[15px] leading-relaxed text-mist">
        <p>Tech Yuva is committed to protecting your privacy and the data you share with us.</p>
        <h3 className={h}>What we collect</h3>
        <p>Only what we need to run events and the community: your name, email address, GitHub handle and your college or organisation.</p>
        <h3 className={h}>How we use it</h3>
        <p>To coordinate workshops, issue verified digital certificates, send event updates and check people in at hackathons.</p>
        <h3 className={h}>Who sees it</h3>
        <p>We never sell, rent or trade member data to advertisers. Data is stored in our database with industry-standard security.</p>
        <h3 className={h}>Questions or removal</h3>
        <p>Write to <a className="text-sky underline underline-offset-4" href={`mailto:${SITE.email}`}>{SITE.email}</a> and we will help with any privacy question or data removal request.</p>
      </div>
    </Modal>
  );
}
