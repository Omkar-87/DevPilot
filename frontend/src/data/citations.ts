export interface Citation {
  file: string;
  path: string;
  start: number;
  lines: string[];
}

const BASE = 'src/main/java/com/acme/payments/';

/** Sample code references used by the canned chat answers. */
export const CITATIONS: Record<string, Citation> = {
  jwt: { file: 'JwtAuthFilter.java', path: BASE + 'security/JwtAuthFilter.java', start: 18, lines: [
    '@Override',
    'protected void doFilterInternal(HttpServletRequest req,',
    '                                HttpServletResponse res,',
    '                                FilterChain chain)',
    '        throws IOException, ServletException {',
    '    String header = req.getHeader("Authorization");',
    '    if (header != null && header.startsWith("Bearer ")) {',
    '        String token = header.substring(7);',
    '        authService.verifyToken(token)',
    '            .ifPresent(SecurityContextHolder.getContext()::setAuthentication);',
    '    }',
    '    chain.doFilter(req, res);',
    '}'] },
  auth: { file: 'AuthService.java', path: BASE + 'security/AuthService.java', start: 42, lines: [
    'public Optional<Authentication> verifyToken(String token) {',
    '    try {',
    '        Claims claims = parser.parseClaimsJws(token).getBody();',
    '        return Optional.of(toAuthentication(claims));',
    '    } catch (JwtException e) {',
    '        log.warn("Rejected token: {}", e.getMessage());',
    '        return Optional.empty();',
    '    }',
    '}'] },
  sec: { file: 'SecurityConfig.java', path: BASE + 'config/SecurityConfig.java', start: 12, lines: [
    '@Bean',
    'SecurityFilterChain chain(HttpSecurity http) throws Exception {',
    '    return http',
    '        .csrf(csrf -> csrf.disable())',
    '        .authorizeHttpRequests(a -> a',
    '            .requestMatchers("/health").permitAll()',
    '            .anyRequest().authenticated())',
    '        .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class)',
    '        .build();',
    '}'] },
  pc: { file: 'PaymentController.java', path: BASE + 'api/PaymentController.java', start: 20, lines: [
    '@RestController',
    '@RequestMapping("/api/payments")',
    'public class PaymentController {',
    '',
    '    @PostMapping',
    '    public PaymentResponse create(@Valid @RequestBody PaymentRequest req) {',
    '        return paymentService.create(req);',
    '    }',
    '',
    '    @GetMapping("/{id}")',
    '    public PaymentResponse get(@PathVariable UUID id) {',
    '        return paymentService.get(id);',
    '    }',
    '}'] },
  ps: { file: 'PaymentService.java', path: BASE + 'service/PaymentService.java', start: 31, lines: [
    '@Transactional',
    'public PaymentResponse create(PaymentRequest req) {',
    '    Payment payment = Payment.from(req);',
    '    payment.markPending();',
    '    Payment saved = paymentRepository.save(payment);',
    '    return PaymentResponse.of(saved);',
    '}'] },
  pr: { file: 'PaymentRepository.java', path: BASE + 'repository/PaymentRepository.java', start: 8, lines: [
    'public interface PaymentRepository extends JpaRepository<Payment, UUID> {',
    '',
    '    List<Payment> findByStatusAndCreatedAtBefore(PaymentStatus status, Instant cutoff);',
    '}'] },
};

export interface Answer {
  text: string;
  cites: string[];
}

/** Keyword-matched canned answers. Replace with the real RAG endpoint. */
export function answerFor(q: string): Answer {
  const s = q.toLowerCase();
  if (/401|error|fail|debug|unauthor|reject/.test(s)) return { cites: ['jwt', 'auth'],
    text: 'A request gets a 401 when no authentication ends up in the security context. That happens if the Authorization header is missing or is not a Bearer token, or if the token fails verification in AuthService (bad signature or expired). Failed verifications are logged as "Rejected token", so check the service logs for the reason.' };
  if (/auth|login|token|jwt|security|secure/.test(s)) return { cites: ['jwt', 'auth', 'sec'],
    text: 'Authentication is stateless and JWT based. JwtAuthFilter runs before every request, reads the Bearer token and asks AuthService.verifyToken to validate it. A valid token becomes the current Authentication. SecurityConfig permits /health without a token and requires authentication for everything else.' };
  if (/architect|structure|layer|design|overview|flow/.test(s)) return { cites: ['pc', 'ps', 'pr'],
    text: 'The service is a classic three-layer Spring Boot app. PaymentController handles HTTP and validation, PaymentService holds the business logic inside a transaction, and PaymentRepository is a Spring Data JPA interface over the payments table.' };
  if (/endpoint|api|route|controller|payment|rest/.test(s)) return { cites: ['pc'],
    text: 'PaymentController is mounted at /api/payments. POST /api/payments validates the request body and creates a payment, and GET /api/payments/{id} returns a single payment by its UUID.' };
  return { cites: [],
    text: 'I could not find code in this repository that clearly answers that. Try asking about authentication, the overall architecture, the REST endpoints or a specific error.' };
}
