import 'package:flutter/material.dart';
import 'package:nectre_app/core/core.dart';
import 'package:nectre_app/widgets/app_bar.widget.dart';
import 'package:nectre_app/widgets/flex.widget.dart';

class _SectionTitle extends StatelessWidget {
  final String title;
  const _SectionTitle(this.title);

  @override
  Widget build(BuildContext context) {
    return Text(
      title,
      style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
    );
  }
}
class _SubSectionTitle extends StatelessWidget {
  final String title;
  const _SubSectionTitle(this.title);

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(top: 12.0, bottom: 6.0),
      child: Text(
        title,
        style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
      ),
    );
  }
}

class _BulletList extends StatelessWidget {
  final List<String> items;
  const _BulletList(this.items);

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: items
          .map(
            (item) => Padding(
          padding: const EdgeInsets.only(bottom: 6.0),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text('? ', style: TextStyle(fontSize: 16)),
              Expanded(
                child: Text(item, style: const TextStyle(height: 1.5)),
              ),
            ],
          ),
        ),
      )
          .toList(),
    );
  }
}

class TermsOfUseModal extends StatelessWidget {
  const TermsOfUseModal({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: AppColumn(
            children: [
              BackAppBar(
                actions: [
                  Text(
                    "Terms of Service",
                    style: TextStyle(
                      color: AppColors.dark,
                      fontWeight: FontWeight.w600,
                      fontSize: 20,
                    ),
                  ),
                ],
              ),
              Expanded(
                child: SingleChildScrollView(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: const [
                      SizedBox(height: 12),
                      Text(
                        'Welcome to Lokson! These Terms of Service (?Terms?) govern your access to and use of Lokson?s platform, services, and applications (?Platform?). '
                            'By accessing or using the Platform, you agree to be bound by these Terms. If you do not agree, please do not use the Platform.',
                        style: TextStyle(height: 1.6),
                      ),
                      SizedBox(height: 20),
                      _SectionTitle('1. Introduction'),
                      Text(
                        'Lokson connects skilled professionals with clients seeking services for various projects. '
                            'Our Platform facilitates collaboration but does not directly engage in transactions between users.',
                        style: TextStyle(height: 1.6),
                      ),
                      SizedBox(height: 20),
                      _SectionTitle('2. Eligibility'),
                      _BulletList([
                        'Be at least 18 years old.',
                        'Provide accurate and up-to-date information during registration.',
                        'Use the Platform in compliance with applicable laws and regulations.',
                      ]),
                      SizedBox(height: 20),
                      _SectionTitle('3. Account Registration'),
                      _SubSectionTitle('a. Creating an Account'),
                      Text(
                        'You must create an account to access certain features of the Platform. '
                            'You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account.',
                        style: TextStyle(height: 1.6),
                      ),
                      SizedBox(height: 10),
                      _SubSectionTitle('b. Account Termination'),
                      Text(
                        'We reserve the right to suspend or terminate your account if you violate these Terms or engage in unauthorized or fraudulent activities.',
                        style: TextStyle(height: 1.6),
                      ),
                      SizedBox(height: 20),
                      _SectionTitle('4. Using the Platform'),
                      _SubSectionTitle('a. For Professionals'),
                      Text(
                        'Professionals can create profiles showcasing their skills, qualifications, and experience. '
                            'You agree to provide accurate information about your skills and credentials. '
                            'You are solely responsible for the quality and delivery of your services.',
                        style: TextStyle(height: 1.6),
                      ),
                      SizedBox(height: 10),
                      _SubSectionTitle('b. For Clients'),
                      Text(
                        'Clients can browse profiles and hire professionals for projects. '
                            'You agree to provide clear and detailed project requirements. '
                            'Payments must be made through the Platform\'s approved methods.',
                        style: TextStyle(height: 1.6),
                      ),
                      SizedBox(height: 20),
                      _SectionTitle('5. Payments'),
                      _SubSectionTitle('a. Payment Processing'),
                      Text(
                        'Payments for services are processed securely through third-party payment providers. '
                            'Lokson may charge service fees, which will be disclosed before transactions are completed.',
                        style: TextStyle(height: 1.6),
                      ),
                      SizedBox(height: 10),
                      _SubSectionTitle('b. Disputes'),
                      Text(
                        'Any disputes between clients and professionals regarding payments must be resolved between the parties. '
                            'Lokson may, at its discretion, mediate disputes but is not obligated to do so.',
                        style: TextStyle(height: 1.6),
                      ),
                      SizedBox(height: 20),
                      _SectionTitle('6. Prohibited Activities'),
                      _BulletList([
                        'Provide false or misleading information.',
                        'Use the Platform for illegal activities.',
                        'Engage in harassment, discrimination, or abusive behavior.',
                        'Circumvent the Platform?s payment systems.',
                        'Post content that infringes on others? intellectual property rights.',
                      ]),
                      SizedBox(height: 20),
                      _SectionTitle('7. Intellectual Property'),
                      Text(
                        'All content, trademarks, logos, and designs on the Platform are owned by Lokson or its licensors. '
                            'You may not copy, reproduce, or distribute any content without prior written consent.',
                        style: TextStyle(height: 1.6),
                      ),
                      SizedBox(height: 20),
                      _SectionTitle('8. Privacy'),
                      Text(
                        'Your use of the Platform is subject to our Privacy Policy. By using Lokson, you consent to our collection and use of your information as described in the Privacy Policy.',
                        style: TextStyle(height: 1.6),
                      ),
                      SizedBox(height: 20),
                      _SectionTitle('9. Limitation of Liability'),
                      Text(
                        'Lokson is a platform for connecting users; we do not guarantee the quality or success of services provided. '
                            'We are not liable for any disputes, damages, or losses arising from your use of the Platform. '
                            'In no event will Lokson?s liability exceed the amount you paid to us in the past six months.',
                        style: TextStyle(height: 1.6),
                      ),
                      SizedBox(height: 20),
                      _SectionTitle('10. Indemnification'),
                      Text(
                        'You agree to indemnify and hold Lokson, its affiliates, and its employees harmless from any claims, losses, or damages arising from:\n'
                            '? Your use of the Platform.\n'
                            '? Your violation of these Terms or applicable laws.\n'
                            '? Any disputes you have with other users.',
                        style: TextStyle(height: 1.6),
                      ),
                      SizedBox(height: 20),
                      _SectionTitle('11. Termination'),
                      Text(
                        'We reserve the right to suspend or terminate your access to the Platform if:\n'
                            '? You violate these Terms.\n'
                            '? We suspect fraudulent or harmful activity.\n'
                            '? You request account deletion.\n\n'
                            'Upon termination, you remain liable for any outstanding fees or obligations.',
                        style: TextStyle(height: 1.6),
                      ),
                      SizedBox(height: 20),
                      _SectionTitle('12. Modifications to the Platform'),
                      Text(
                        'We may update or discontinue certain features or services without prior notice. '
                            'We are not liable for any modifications or disruptions to the Platform.',
                        style: TextStyle(height: 1.6),
                      ),
                      SizedBox(height: 20),
                      _SectionTitle('13. Governing Law'),
                      Text(
                        'These Terms are governed by the laws of Federal Republic of Nigeria. '
                            'Any disputes arising from these Terms will be resolved in the courts of Federal Republic of Nigeria.',
                        style: TextStyle(height: 1.6),
                      ),
                      SizedBox(height: 20),
                      _SectionTitle('14. Amendments'),
                      Text(
                        'We may update these Terms periodically. If we make significant changes, we will notify you via email or the Platform. '
                            'Continued use of the Platform after such updates constitutes your acceptance of the revised Terms.',
                        style: TextStyle(height: 1.6),
                      ),
                      SizedBox(height: 20),
                      _SectionTitle('15. Contact Us'),
                      Text(
                        'If you have any questions or concerns about these Terms, please contact us:\n\n'
                            'Email: info@lokson.com\n\n'
                            'By using Lokson, you acknowledge that you have read, understood, and agree to abide by these Terms.',
                        style: TextStyle(height: 1.6),
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

