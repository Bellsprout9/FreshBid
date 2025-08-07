# Coding Conventions

## Common Naming Conventions
- **Packages**: Use lowercase letters and dots (com.example.project.domain)
- **Classes/Interfaces**: Use PascalCase (MemberService)
- **Methods/Variables**: Use camelCase (findMemberById)
- **Constants**: Use all uppercase letters with underscores (MAX_SIZE)

## Package Structure
- Group by domain within a layered architecture
- Use a global package for shared configurations, exception handlers, and utilities
- Inside each domain package, create controller, dto, entity, repository, and service sub-packages

## Java & Spring Boot
- Define interfaces for services and write business logic in their implementation classes
- Use constructor injection for all dependencies and declare them with the final keyword. Use Lombok's @RequiredArgsConstructor
- Apply @Transactional(readOnly = true) at the class level for services that primarily read data to optimize performance
- Use DTOs (Data Transfer Objects) for request and response payloads. Never expose JPA entities in the API
- Use Java Records for immutable DTOs to reduce boilerplate code
- Validate request data within DTOs using @Valid and other validation annotations

## JPA & Entity
- Use Long for the entity's ID type and GenerationType.IDENTITY as the generation strategy
- Default all entity associations (@ManyToOne, @OneToMany, etc.) to FetchType.LAZY to prevent N+1 query problems
- In bidirectional relationships, add helper methods to ensure data consistency on both sides of the association
- Be careful with the toString() method to avoid circular references; exclude related entities

## QueryDSL
- Write complex and dynamic queries with QueryDSL for type safety
- Register JPAQueryFactory as a Spring Bean for easy injection
- Statically import Q-Type classes to improve query readability (e.g., import static com.example.project.domain.member.entity.QMember.member;)
- For custom query logic, create a [RepositoryName]Custom interface and a [RepositoryName]Impl implementation, then have your main repository extend the custom interface

## JUnit Testing
- Follow the **Given-When-Then** pattern for test structure
  - **Given**: 테스트에 필요한 데이터 및 상태 설정
  - **When**: 테스트하고자 하는 메서드 실행
  - **Then**: 결과 검증 및 예상 동작 확인
- Test method naming: `should[ExpectedBehavior]_when[StateUnderTest]` 형식 사용
- Use `@DisplayName` annotation to provide clear Korean descriptions for test methods
- Use `@Test`, `@BeforeEach`, `@AfterEach` annotations appropriately
- For integration tests, use `@SpringBootTest` and `@Transactional` for database rollback
- Mock external dependencies using `@MockBean` or `@Mock` annotations
- Group related test methods in nested classes using `@Nested` annotation
- Use AssertJ for fluent assertions (e.g., `assertThat(result).isEqualTo(expected)`)

### Test Structure Example
```java
@DisplayName("회원 서비스 테스트")
class MemberServiceTest {
    
    @Test
    @DisplayName("회원 ID로 회원을 조회할 수 있다")
    void shouldReturnMember_whenValidIdProvided() {
        // Given
        Long memberId = 1L;
        Member expectedMember = Member.builder()
            .id(memberId)
            .name("홍길동")
            .build();
        given(memberRepository.findById(memberId)).willReturn(Optional.of(expectedMember));
        
        // When
        Member actualMember = memberService.findById(memberId);
        
        // Then
        assertThat(actualMember.getId()).isEqualTo(memberId);
        assertThat(actualMember.getName()).isEqualTo("홍길동");
    }
}
```