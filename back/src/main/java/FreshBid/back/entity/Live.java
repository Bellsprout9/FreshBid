package FreshBid.back.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "live")
public class Live {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
}
