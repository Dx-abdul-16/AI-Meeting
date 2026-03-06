//Repository

List<Meeting> findByTranscriptContaining(String keyword);

//Controller

@GetMapping("/search")
public List<Meeting> search(@RequestParam String keyword){
 return repo.findByTranscriptContaining(keyword);
}